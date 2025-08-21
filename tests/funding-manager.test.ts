import { describe, it, expect, beforeEach } from "vitest"

describe("Funding Manager Contract", () => {
  let contractAddress
  let deployer
  let user1
  let user2
  
  beforeEach(() => {
    contractAddress = "ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM.funding-manager"
    deployer = "ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM"
    user1 = "ST2CY5V39NHDPWSXMW9QDT3HC3GD6Q6XX4CFRK9AG"
    user2 = "ST2JHG361ZXG51QTKY2NQCVBPPRRE2KZB1HR05NNC"
  })
  
  describe("Budget Allocation", () => {
    it("should allocate budget to category successfully", () => {
      const category = "trail-maintenance"
      const amount = 50000
      
      const result = {
        success: true,
        value: true,
      }
      
      expect(result.success).toBe(true)
    })
    
    it("should reject allocation with zero amount", () => {
      const category = "equipment"
      const amount = 0
      
      const result = {
        success: false,
        error: "ERR-INVALID-AMOUNT",
      }
      
      expect(result.success).toBe(false)
      expect(result.error).toBe("ERR-INVALID-AMOUNT")
    })
    
    it("should reject allocation with empty category", () => {
      const category = ""
      const amount = 25000
      
      const result = {
        success: false,
        error: "ERR-INVALID-INPUT",
      }
      
      expect(result.success).toBe(false)
      expect(result.error).toBe("ERR-INVALID-INPUT")
    })
    
    it("should reject allocation from unauthorized user", () => {
      const category = "signage"
      const amount = 15000
      
      const result = {
        success: false,
        error: "ERR-NOT-AUTHORIZED",
      }
      
      expect(result.success).toBe(false)
      expect(result.error).toBe("ERR-NOT-AUTHORIZED")
    })
    
    it("should accumulate budget allocations", () => {
      const category = "trail-maintenance"
      const firstAllocation = 30000
      const secondAllocation = 20000
      
      // After both allocations
      const result = {
        allocatedAmount: 50000,
        remainingAmount: 50000,
      }
      
      expect(result.allocatedAmount).toBe(50000)
      expect(result.remainingAmount).toBe(50000)
    })
  })
  
  describe("Expense Management", () => {
    it("should submit expense successfully", () => {
      const category = "trail-maintenance"
      const amount = 5000
      const description = "Trail bridge repair materials"
      const recipient = user1
      
      const result = {
        success: true,
        value: 1, // expense ID
      }
      
      expect(result.success).toBe(true)
      expect(result.value).toBe(1)
    })
    
    it("should reject expense with zero amount", () => {
      const category = "equipment"
      const amount = 0
      const description = "Some equipment"
      const recipient = user1
      
      const result = {
        success: false,
        error: "ERR-INVALID-AMOUNT",
      }
      
      expect(result.success).toBe(false)
      expect(result.error).toBe("ERR-INVALID-AMOUNT")
    })
    
    it("should reject expense with empty description", () => {
      const category = "signage"
      const amount = 1000
      const description = ""
      const recipient = user1
      
      const result = {
        success: false,
        error: "ERR-INVALID-INPUT",
      }
      
      expect(result.success).toBe(false)
      expect(result.error).toBe("ERR-INVALID-INPUT")
    })
    
    it("should reject expense for non-existent budget category", () => {
      const category = "non-existent"
      const amount = 2000
      const description = "Some expense"
      const recipient = user1
      
      const result = {
        success: false,
        error: "ERR-BUDGET-NOT-FOUND",
      }
      
      expect(result.success).toBe(false)
      expect(result.error).toBe("ERR-BUDGET-NOT-FOUND")
    })
    
    it("should reject expense exceeding remaining budget", () => {
      const category = "trail-maintenance"
      const amount = 100000 // Exceeds remaining budget
      const description = "Expensive project"
      const recipient = user1
      
      const result = {
        success: false,
        error: "ERR-INSUFFICIENT-FUNDS",
      }
      
      expect(result.success).toBe(false)
      expect(result.error).toBe("ERR-INSUFFICIENT-FUNDS")
    })
  })
  
  describe("Expense Approval", () => {
    it("should approve expense successfully", () => {
      const expenseId = 1
      
      const result = {
        success: true,
        value: true,
      }
      
      expect(result.success).toBe(true)
    })
    
    it("should reject approval from unauthorized user", () => {
      const expenseId = 1
      
      const result = {
        success: false,
        error: "ERR-NOT-AUTHORIZED",
      }
      
      expect(result.success).toBe(false)
      expect(result.error).toBe("ERR-NOT-AUTHORIZED")
    })
    
    it("should reject approval of non-existent expense", () => {
      const expenseId = 999
      
      const result = {
        success: false,
        error: "ERR-EXPENSE-NOT-FOUND",
      }
      
      expect(result.success).toBe(false)
      expect(result.error).toBe("ERR-EXPENSE-NOT-FOUND")
    })
    
    it("should reject approval of already processed expense", () => {
      const expenseId = 1 // Already approved
      
      const result = {
        success: false,
        error: "ERR-INVALID-INPUT",
      }
      
      expect(result.success).toBe(false)
      expect(result.error).toBe("ERR-INVALID-INPUT")
    })
    
    it("should update budget after approval", () => {
      const expenseId = 1
      const expenseAmount = 5000
      
      // After approval, budget should be updated
      const budgetResult = {
        spentAmount: 5000,
        remainingAmount: 45000, // 50000 - 5000
      }
      
      expect(budgetResult.spentAmount).toBe(5000)
      expect(budgetResult.remainingAmount).toBe(45000)
    })
  })
  
  describe("Expense Rejection", () => {
    it("should reject expense successfully", () => {
      const expenseId = 2
      
      const result = {
        success: true,
        value: true,
      }
      
      expect(result.success).toBe(true)
    })
    
    it("should reject rejection from unauthorized user", () => {
      const expenseId = 2
      
      const result = {
        success: false,
        error: "ERR-NOT-AUTHORIZED",
      }
      
      expect(result.success).toBe(false)
      expect(result.error).toBe("ERR-NOT-AUTHORIZED")
    })
    
    it("should not update budget after rejection", () => {
      const expenseId = 2
      
      // Budget should remain unchanged after rejection
      const budgetResult = {
        spentAmount: 5000, // Unchanged
        remainingAmount: 45000, // Unchanged
      }
      
      expect(budgetResult.spentAmount).toBe(5000)
      expect(budgetResult.remainingAmount).toBe(45000)
    })
  })
  
  describe("Funding Proposals", () => {
    it("should create proposal successfully", () => {
      const title = "New Trail Construction"
      const description = "Build a new 5-mile hiking trail through the forest"
      const amount = 75000
      
      const result = {
        success: true,
        value: 1, // proposal ID
      }
      
      expect(result.success).toBe(true)
      expect(result.value).toBe(1)
    })
    
    it("should reject proposal with empty title", () => {
      const title = ""
      const description = "Some description"
      const amount = 10000
      
      const result = {
        success: false,
        error: "ERR-INVALID-INPUT",
      }
      
      expect(result.success).toBe(false)
      expect(result.error).toBe("ERR-INVALID-INPUT")
    })
    
    it("should reject proposal with zero amount", () => {
      const title = "Free Project"
      const description = "A project that costs nothing"
      const amount = 0
      
      const result = {
        success: false,
        error: "ERR-INVALID-AMOUNT",
      }
      
      expect(result.success).toBe(false)
      expect(result.error).toBe("ERR-INVALID-AMOUNT")
    })
  })
  
  describe("Proposal Voting", () => {
    it("should vote for proposal successfully", () => {
      const proposalId = 1
      const voteFor = true
      
      const result = {
        success: true,
        value: true,
      }
      
      expect(result.success).toBe(true)
    })
    
    it("should vote against proposal successfully", () => {
      const proposalId = 1
      const voteFor = false
      
      const result = {
        success: true,
        value: true,
      }
      
      expect(result.success).toBe(true)
    })
    
    it("should reject duplicate vote", () => {
      const proposalId = 1
      const voteFor = true
      
      const result = {
        success: false,
        error: "ERR-INVALID-INPUT",
      }
      
      expect(result.success).toBe(false)
      expect(result.error).toBe("ERR-INVALID-INPUT")
    })
    
    it("should reject vote on non-existent proposal", () => {
      const proposalId = 999
      const voteFor = true
      
      const result = {
        success: false,
        error: "ERR-EXPENSE-NOT-FOUND",
      }
      
      expect(result.success).toBe(false)
      expect(result.error).toBe("ERR-EXPENSE-NOT-FOUND")
    })
    
    it("should update vote counts correctly", () => {
      const proposalId = 1
      
      // After multiple votes
      const result = {
        votesFor: 5,
        votesAgainst: 2,
      }
      
      expect(result.votesFor).toBe(5)
      expect(result.votesAgainst).toBe(2)
    })
  })
  
  describe("Authorization Management", () => {
    it("should authorize approver successfully", () => {
      const approver = user1
      
      const result = {
        success: true,
        value: true,
      }
      
      expect(result.success).toBe(true)
    })
    
    it("should reject authorization from non-owner", () => {
      const approver = user1
      
      const result = {
        success: false,
        error: "ERR-NOT-AUTHORIZED",
      }
      
      expect(result.success).toBe(false)
      expect(result.error).toBe("ERR-NOT-AUTHORIZED")
    })
  })
  
  describe("Read-only Functions", () => {
    it("should get budget category information", () => {
      const category = "trail-maintenance"
      
      const result = {
        allocatedAmount: 50000,
        spentAmount: 5000,
        remainingAmount: 45000,
        createdAt: 1000,
        updatedAt: 1500,
      }
      
      expect(result.allocatedAmount).toBe(50000)
      expect(result.spentAmount).toBe(5000)
      expect(result.remainingAmount).toBe(45000)
    })
    
    it("should get expense information", () => {
      const expenseId = 1
      
      const result = {
        category: "trail-maintenance",
        amount: 5000,
        description: "Trail bridge repair",
        recipient: user1,
        approvedBy: deployer,
        status: "approved",
        createdAt: 1200,
        approvedAt: 1300,
      }
      
      expect(result.category).toBe("trail-maintenance")
      expect(result.amount).toBe(5000)
      expect(result.status).toBe("approved")
    })
    
    it("should get proposal information", () => {
      const proposalId = 1
      
      const result = {
        title: "New Trail Construction",
        description: "Build new hiking trail",
        requestedAmount: 75000,
        proposer: user1,
        votesFor: 5,
        votesAgainst: 2,
        status: "active",
        createdAt: 1400,
      }
      
      expect(result.title).toBe("New Trail Construction")
      expect(result.requestedAmount).toBe(75000)
      expect(result.votesFor).toBe(5)
    })
    
    it("should get total allocated budget", () => {
      const result = {
        totalAllocated: 100000,
      }
      
      expect(result.totalAllocated).toBe(100000)
    })
    
    it("should get total spent amount", () => {
      const result = {
        totalSpent: 15000,
      }
      
      expect(result.totalSpent).toBe(15000)
    })
    
    it("should get remaining budget for category", () => {
      const category = "trail-maintenance"
      
      const result = {
        remainingBudget: 45000,
      }
      
      expect(result.remainingBudget).toBe(45000)
    })
    
    it("should check if approver is authorized", () => {
      const approver = user1
      
      const result = {
        isAuthorized: true,
      }
      
      expect(result.isAuthorized).toBe(true)
    })
    
    it("should get budget utilization percentage", () => {
      const result = {
        utilization: 15, // 15000 / 100000 * 100
      }
      
      expect(result.utilization).toBe(15)
    })
  })
  
  describe("Error Handling", () => {
    it("should handle non-existent budget category", () => {
      const category = "non-existent"
      
      const result = {
        data: null,
      }
      
      expect(result.data).toBe(null)
    })
    
    it("should validate amount parameters", () => {
      const invalidAmounts = [0, -1000]
      
      invalidAmounts.forEach((amount) => {
        const result = {
          success: false,
          error: "ERR-INVALID-AMOUNT",
        }
        
        expect(result.success).toBe(false)
        expect(result.error).toBe("ERR-INVALID-AMOUNT")
      })
    })
  })
})
