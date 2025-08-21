# Outdoor Recreation and Trail Management System

A comprehensive blockchain-based system for managing outdoor recreation areas, built with Clarity smart contracts on the Stacks blockchain.

## Overview

This system provides transparent, community-driven management of outdoor recreation areas through five interconnected smart contracts:

- **Trail Registry**: Manages trail information, difficulty ratings, and status
- **Safety Monitor**: Tracks incidents and safety scores with community reporting
- **Usage Tracker**: Monitors visitor patterns and environmental impact
- **Funding Manager**: Handles transparent budget allocation and expense tracking
- **Permit System**: Manages capacity control and permit issuance

## Key Features

### Trail Management
- Register and update trail information
- Track difficulty ratings (1-5 scale)
- Monitor trail status (open/closed/maintenance)
- Community-driven updates and maintenance requests

### Safety Monitoring
- Community incident reporting system
- Automated safety score calculation
- Emergency contact integration
- Historical safety data tracking

### Usage Analytics
- Visitor count tracking
- Environmental impact assessment
- Peak usage pattern analysis
- Capacity management insights

### Transparent Funding
- Public budget allocation tracking
- Expense reporting and verification
- Community funding proposals
- Volunteer coordination rewards

### Permit Management
- Automated permit issuance
- Capacity-based access control
- Dynamic pricing based on demand
- Group permit management

## Technical Architecture

### Smart Contracts
- `trail-registry.clar`: Core trail data management
- `safety-monitor.clar`: Incident reporting and safety tracking
- `usage-tracker.clar`: Visitor analytics and environmental monitoring
- `funding-manager.clar`: Budget and expense management
- `permit-system.clar`: Access control and permit issuance

### Data Structures
- Trails: ID, name, difficulty, location, status, safety score
- Incidents: Type, severity, location, reporter, timestamp
- Usage: Daily counts, environmental metrics, peak times
- Funding: Budgets, expenses, proposals, allocations
- Permits: User, trail, date, group size, fee

## Getting Started

### Prerequisites
- Clarinet CLI installed
- Node.js 18+ for testing
- Stacks wallet for deployment

### Installation
\`\`\`bash
git clone <repository-url>
cd trail-management-system
npm install
\`\`\`

### Testing
\`\`\`bash
npm test
\`\`\`

### Deployment
\`\`\`bash
clarinet deploy --testnet
\`\`\`

## Usage Examples

### Register a New Trail
```clarity
(contract-call? .trail-registry register-trail 
  "Mountain Peak Trail" 
  u4 
  "Challenging mountain trail with scenic views")
