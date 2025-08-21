;; Funding Manager Contract
;; Handles transparent budget allocation and expense tracking

;; Constants
(define-constant CONTRACT-OWNER tx-sender)
(define-constant ERR-NOT-AUTHORIZED (err u400))
(define-constant ERR-INSUFFICIENT-FUNDS (err u401))
(define-constant ERR-INVALID-AMOUNT (err u402))
(define-constant ERR-BUDGET-NOT-FOUND (err u403))
(define-constant ERR-EXPENSE-NOT-FOUND (err u404))
(define-constant ERR-INVALID-INPUT (err u405))

;; Data Variables
(define-data-var total-budget uint u0)
(define-data-var total-allocated uint u0)
(define-data-var total-spent uint u0)
(define-data-var next-expense-id uint u1)

;; Data Maps
(define-map budget-categories (string-ascii 50) {
  allocated-amount: uint,
  spent-amount: uint,
  remaining-amount: uint,
  created-at: uint,
  updated-at: uint
})

(define-map expenses uint {
  category: (string-ascii 50),
  amount: uint,
  description: (string-ascii 200),
  recipient: principal,
  approved-by: principal,
  status: (string-ascii 20),
  created-at: uint,
  approved-at: (optional uint)
})

(define-map funding-proposals uint {
  title: (string-ascii 100),
  description: (string-ascii 500),
  requested-amount: uint,
  proposer: principal,
  votes-for: uint,
  votes-against: uint,
  status: (string-ascii 20),
  created-at: uint
})

(define-map authorized-approvers principal bool)
(define-map proposal-votes {proposal-id: uint, voter: principal} bool)

;; Public Functions

;; Allocate budget to category
(define-public (allocate-budget (category (string-ascii 50)) (amount uint))
  (begin
    (asserts! (is-eq tx-sender CONTRACT-OWNER) ERR-NOT-AUTHORIZED)
    (asserts! (> amount u0) ERR-INVALID-AMOUNT)
    (asserts! (> (len category) u0) ERR-INVALID-INPUT)

    (let ((current-budget (default-to {
            allocated-amount: u0,
            spent-amount: u0,
            remaining-amount: u0,
            created-at: u0,
            updated-at: u0
          } (map-get? budget-categories category))))

      (map-set budget-categories category {
        allocated-amount: (+ (get allocated-amount current-budget) amount),
        spent-amount: (get spent-amount current-budget),
        remaining-amount: (+ (get remaining-amount current-budget) amount),
        created-at: (if (is-eq (get created-at current-budget) u0) block-height (get created-at current-budget)),
        updated-at: block-height
      })

      (var-set total-allocated (+ (var-get total-allocated) amount))
      (ok true)
    )
  )
)

;; Submit expense for approval
(define-public (submit-expense (category (string-ascii 50)) (amount uint) (description (string-ascii 200)) (recipient principal))
  (let ((expense-id (var-get next-expense-id))
        (budget (unwrap! (map-get? budget-categories category) ERR-BUDGET-NOT-FOUND)))
    (asserts! (> amount u0) ERR-INVALID-AMOUNT)
    (asserts! (> (len description) u0) ERR-INVALID-INPUT)
    (asserts! (>= (get remaining-amount budget) amount) ERR-INSUFFICIENT-FUNDS)

    (map-set expenses expense-id {
      category: category,
      amount: amount,
      description: description,
      recipient: recipient,
      approved-by: tx-sender,
      status: "pending",
      created-at: block-height,
      approved-at: none
    })

    (var-set next-expense-id (+ expense-id u1))
    (ok expense-id)
  )
)

;; Approve expense
(define-public (approve-expense (expense-id uint))
  (let ((expense (unwrap! (map-get? expenses expense-id) ERR-EXPENSE-NOT-FOUND))
        (budget (unwrap! (map-get? budget-categories (get category expense)) ERR-BUDGET-NOT-FOUND)))
    (asserts! (or (is-eq tx-sender CONTRACT-OWNER) (default-to false (map-get? authorized-approvers tx-sender))) ERR-NOT-AUTHORIZED)
    (asserts! (is-eq (get status expense) "pending") ERR-INVALID-INPUT)
    (asserts! (>= (get remaining-amount budget) (get amount expense)) ERR-INSUFFICIENT-FUNDS)

    ;; Update expense status
    (map-set expenses expense-id (merge expense {
      status: "approved",
      approved-by: tx-sender,
      approved-at: (some block-height)
    }))

    ;; Update budget
    (map-set budget-categories (get category expense) (merge budget {
      spent-amount: (+ (get spent-amount budget) (get amount expense)),
      remaining-amount: (- (get remaining-amount budget) (get amount expense)),
      updated-at: block-height
    }))

    (var-set total-spent (+ (var-get total-spent) (get amount expense)))
    (ok true)
  )
)

;; Reject expense
(define-public (reject-expense (expense-id uint))
  (let ((expense (unwrap! (map-get? expenses expense-id) ERR-EXPENSE-NOT-FOUND)))
    (asserts! (or (is-eq tx-sender CONTRACT-OWNER) (default-to false (map-get? authorized-approvers tx-sender))) ERR-NOT-AUTHORIZED)
    (asserts! (is-eq (get status expense) "pending") ERR-INVALID-INPUT)

    (map-set expenses expense-id (merge expense {
      status: "rejected",
      approved-by: tx-sender,
      approved-at: (some block-height)
    }))

    (ok true)
  )
)

;; Create funding proposal
(define-public (create-proposal (title (string-ascii 100)) (description (string-ascii 500)) (amount uint))
  (let ((proposal-id (var-get next-expense-id))) ;; Reusing counter for simplicity
    (asserts! (> (len title) u0) ERR-INVALID-INPUT)
    (asserts! (> (len description) u0) ERR-INVALID-INPUT)
    (asserts! (> amount u0) ERR-INVALID-AMOUNT)

    (map-set funding-proposals proposal-id {
      title: title,
      description: description,
      requested-amount: amount,
      proposer: tx-sender,
      votes-for: u0,
      votes-against: u0,
      status: "active",
      created-at: block-height
    })

    (var-set next-expense-id (+ proposal-id u1))
    (ok proposal-id)
  )
)

;; Vote on proposal
(define-public (vote-on-proposal (proposal-id uint) (vote-for bool))
  (let ((proposal (unwrap! (map-get? funding-proposals proposal-id) ERR-EXPENSE-NOT-FOUND)))
    (asserts! (is-eq (get status proposal) "active") ERR-INVALID-INPUT)
    (asserts! (is-none (map-get? proposal-votes {proposal-id: proposal-id, voter: tx-sender})) ERR-INVALID-INPUT)

    ;; Record vote
    (map-set proposal-votes {proposal-id: proposal-id, voter: tx-sender} vote-for)

    ;; Update proposal vote counts
    (if vote-for
      (map-set funding-proposals proposal-id (merge proposal {
        votes-for: (+ (get votes-for proposal) u1)
      }))
      (map-set funding-proposals proposal-id (merge proposal {
        votes-against: (+ (get votes-against proposal) u1)
      }))
    )

    (ok true)
  )
)

;; Authorize expense approver
(define-public (authorize-approver (approver principal))
  (begin
    (asserts! (is-eq tx-sender CONTRACT-OWNER) ERR-NOT-AUTHORIZED)
    (map-set authorized-approvers approver true)
    (ok true)
  )
)

;; Read-only Functions

;; Get budget category information
(define-read-only (get-budget-category (category (string-ascii 50)))
  (map-get? budget-categories category)
)

;; Get expense information
(define-read-only (get-expense (expense-id uint))
  (map-get? expenses expense-id)
)

;; Get funding proposal
(define-read-only (get-proposal (proposal-id uint))
  (map-get? funding-proposals proposal-id)
)

;; Get total budget allocated
(define-read-only (get-total-allocated)
  (var-get total-allocated)
)

;; Get total spent
(define-read-only (get-total-spent)
  (var-get total-spent)
)

;; Get remaining budget for category
(define-read-only (get-remaining-budget (category (string-ascii 50)))
  (match (map-get? budget-categories category)
    budget (some (get remaining-amount budget))
    none
  )
)

;; Check if approver is authorized
(define-read-only (is-authorized-approver (approver principal))
  (default-to false (map-get? authorized-approvers approver))
)

;; Get budget utilization percentage
(define-read-only (get-budget-utilization)
  (let ((allocated (var-get total-allocated)))
    (if (> allocated u0)
      (/ (* (var-get total-spent) u100) allocated)
      u0
    )
  )
)

;; Get next expense ID
(define-read-only (get-next-expense-id)
  (var-get next-expense-id)
)
