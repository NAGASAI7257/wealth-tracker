/* ============================================
   database.js — In-Browser Database (localStorage)
   Simulates MySQL tables from the project report
   Tables: users, categories, transactions,
           budgets, investments, savings_goals
   ============================================ */

const DB = {

  // ── Load from localStorage or seed fresh data ──
  load() {
    const stored = localStorage.getItem("wt_db");
    if (stored) return JSON.parse(stored);
    return this.seed();
  },

  // ── Save current state to localStorage ──
  save(db) {
    localStorage.setItem("wt_db", JSON.stringify(db));
    return db;
  },

  // ── Seed initial demo data ──
  seed() {
    const db = {
      users: [
        { user_id: 1, username: "demo", password: "demo123", email: "demo@wealthtracker.com" }
      ],
      categories: [
        { category_id: 1,  name: "Food & Dining"   },
        { category_id: 2,  name: "Rent & Housing"  },
        { category_id: 3,  name: "Transport"        },
        { category_id: 4,  name: "Utilities"        },
        { category_id: 5,  name: "Entertainment"    },
        { category_id: 6,  name: "Healthcare"       },
        { category_id: 7,  name: "Shopping"         },
        { category_id: 8,  name: "Salary"           },
        { category_id: 9,  name: "Freelance"        },
        { category_id: 10, name: "Investments"      }
      ],
      transactions: [
        { txn_id:1, user_id:1, amount:85000, type:"INCOME",  category_id:8, txn_date:"2025-06-01", description:"Monthly Salary",        payment_mode:"Bank Transfer" },
        { txn_id:2, user_id:1, amount:12000, type:"EXPENSE", category_id:2, txn_date:"2025-06-02", description:"Apartment Rent",         payment_mode:"Bank Transfer" },
        { txn_id:3, user_id:1, amount:3200,  type:"EXPENSE", category_id:1, txn_date:"2025-06-04", description:"Groceries & Eating Out", payment_mode:"UPI"           },
        { txn_id:4, user_id:1, amount:1800,  type:"EXPENSE", category_id:3, txn_date:"2025-06-05", description:"Metro & Cab rides",      payment_mode:"UPI"           },
        { txn_id:5, user_id:1, amount:15000, type:"INCOME",  category_id:9, txn_date:"2025-06-06", description:"Freelance Project",      payment_mode:"Bank Transfer" },
        { txn_id:6, user_id:1, amount:2400,  type:"EXPENSE", category_id:4, txn_date:"2025-06-07", description:"Electricity & Internet", payment_mode:"UPI"           },
        { txn_id:7, user_id:1, amount:5000,  type:"EXPENSE", category_id:7, txn_date:"2025-06-08", description:"New Headphones",         payment_mode:"Card"          },
        { txn_id:8, user_id:1, amount:85000, type:"INCOME",  category_id:8, txn_date:"2025-05-01", description:"Monthly Salary",         payment_mode:"Bank Transfer" },
        { txn_id:9, user_id:1, amount:13500, type:"EXPENSE", category_id:2, txn_date:"2025-05-02", description:"Apartment Rent",         payment_mode:"Bank Transfer" },
        { txn_id:10,user_id:1, amount:2900,  type:"EXPENSE", category_id:1, txn_date:"2025-05-10", description:"Food & Snacks",          payment_mode:"UPI"           }
      ],
      budgets: [
        { budget_id:1, user_id:1, category_id:1, month_year:"2025-06", limit_amount:5000  },
        { budget_id:2, user_id:1, category_id:2, month_year:"2025-06", limit_amount:15000 },
        { budget_id:3, user_id:1, category_id:3, month_year:"2025-06", limit_amount:2500  },
        { budget_id:4, user_id:1, category_id:7, month_year:"2025-06", limit_amount:4000  }
      ],
      investments: [
        { inv_id:1, user_id:1, asset_name:"Infosys Ltd",          asset_type:"STOCK", invested_amount:50000,  current_value:62000,  purchase_date:"2024-01-15", broker:"Zerodha" },
        { inv_id:2, user_id:1, asset_name:"HDFC Flexi Cap Fund",  asset_type:"MF",    invested_amount:120000, current_value:141000, purchase_date:"2023-06-01", broker:"Groww"   },
        { inv_id:3, user_id:1, asset_name:"SBI Fixed Deposit",    asset_type:"FD",    invested_amount:200000, current_value:215000, purchase_date:"2024-03-01", broker:"SBI"     },
        { inv_id:4, user_id:1, asset_name:"TCS Ltd",              asset_type:"STOCK", invested_amount:75000,  current_value:71000,  purchase_date:"2024-07-01", broker:"Zerodha" }
      ],
      savings_goals: [
        { goal_id:1, user_id:1, name:"Emergency Fund",    target_amount:300000, saved_amount:180000, target_date:"2025-12-31" },
        { goal_id:2, user_id:1, name:"Vacation - Maldives", target_amount:80000, saved_amount:35000, target_date:"2025-10-01" },
        { goal_id:3, user_id:1, name:"New Laptop",        target_amount:120000, saved_amount:120000, target_date:"2025-03-01" }
      ],
      nextIds: { txn:11, budget:5, inv:5, goal:4 }
    };
    return this.save(db);
  },

  // ── CRUD helpers ──

  getTransactions(user_id) {
    const db = this.load();
    return db.transactions.filter(t => t.user_id === user_id);
  },

  addTransaction(data) {
    const db = this.load();
    const record = { txn_id: db.nextIds.txn++, ...data };
    db.transactions.push(record);
    this.save(db);
    return record;
  },

  updateTransaction(txn_id, data) {
    const db = this.load();
    db.transactions = db.transactions.map(t => t.txn_id === txn_id ? { ...t, ...data } : t);
    this.save(db);
  },

  deleteTransaction(txn_id) {
    const db = this.load();
    db.transactions = db.transactions.filter(t => t.txn_id !== txn_id);
    this.save(db);
  },

  getBudgets(user_id, month_year) {
    const db = this.load();
    return db.budgets.filter(b => b.user_id === user_id && b.month_year === month_year);
  },

  saveBudget(data) {
    const db = this.load();
    const exists = db.budgets.find(b => b.user_id === data.user_id && b.category_id === data.category_id && b.month_year === data.month_year);
    if (exists) {
      db.budgets = db.budgets.map(b => b.budget_id === exists.budget_id ? { ...b, limit_amount: data.limit_amount } : b);
    } else {
      db.budgets.push({ budget_id: db.nextIds.budget++, ...data });
    }
    this.save(db);
  },

  deleteBudget(budget_id) {
    const db = this.load();
    db.budgets = db.budgets.filter(b => b.budget_id !== budget_id);
    this.save(db);
  },

  getInvestments(user_id) {
    const db = this.load();
    return db.investments.filter(i => i.user_id === user_id);
  },

  addInvestment(data) {
    const db = this.load();
    const record = { inv_id: db.nextIds.inv++, ...data };
    db.investments.push(record);
    this.save(db);
    return record;
  },

  updateInvestment(inv_id, data) {
    const db = this.load();
    db.investments = db.investments.map(i => i.inv_id === inv_id ? { ...i, ...data } : i);
    this.save(db);
  },

  deleteInvestment(inv_id) {
    const db = this.load();
    db.investments = db.investments.filter(i => i.inv_id !== inv_id);
    this.save(db);
  },

  getGoals(user_id) {
    const db = this.load();
    return db.savings_goals.filter(g => g.user_id === user_id);
  },

  addGoal(data) {
    const db = this.load();
    const record = { goal_id: db.nextIds.goal++, ...data };
    db.savings_goals.push(record);
    this.save(db);
    return record;
  },

  updateGoal(goal_id, data) {
    const db = this.load();
    db.savings_goals = db.savings_goals.map(g => g.goal_id === goal_id ? { ...g, ...data } : g);
    this.save(db);
  },

  deleteGoal(goal_id) {
    const db = this.load();
    db.savings_goals = db.savings_goals.filter(g => g.goal_id !== goal_id);
    this.save(db);
  },

  getCategories() {
    return this.load().categories;
  },

  getCategoryMap() {
    const map = {};
    this.getCategories().forEach(c => map[c.category_id] = c.name);
    return map;
  }
};
