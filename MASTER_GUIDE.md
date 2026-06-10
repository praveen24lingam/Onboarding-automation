# NavGurukul Onboarding Platform - Master Prompt Guide

**Last Updated:** June 2026  
**Status:** Ready for AI-Assisted Development  
**Estimated Build Time:** 60-80 hours with AI assistance

---

## QUICK START

You have **4 documents**:
1. **NAVGURUKUL_PROMPTS_PART_1.md** — Foundation (P0, P1), Database (B1), NestJS base (B2), Tailwind (F1)
2. **NAVGURUKUL_PROMPTS_PART_3.md** ← **START HERE after Part 1** — All backend modules (B3–B12) + Component library + Auth pages + Layouts (F2–F6)
3. **NAVGURUKUL_PROMPTS_PART_2.md** — All page screens (F7–F11), API integration, Debug prompts, Deployment
4. **This Guide** — Overview and navigation

**READING ORDER: Part 1 → Part 3 → Part 2**

---

## COMPLETE PROMPT ROADMAP

### **Phase 1: Foundation (P0-P1) - 2-3 hours**

| Prompt | Purpose | File | Status |
|--------|---------|------|--------|
| P0 | Monorepo setup from scratch | Part 1 | FIRST |
| P1 | Run local dev environment | Part 1 | SECOND |

**What you'll have:**
- pnpm monorepo with apps/web, apps/api, packages/types
- Docker PostgreSQL + Redis running
- Next.js and NestJS scaffolded
- All dependencies installed

---

### **Phase 2: Database & Backend (B1-B12) - 20-25 hours**

| Prompt | Purpose | File | Status |
|--------|---------|------|--------|
| B1 | Database schema & Prisma | **Part 1** | FIRST (after P1) |
| B2 | NestJS foundation & response envelope | **Part 1** | |
| B3 | Authentication module | **Part 3** | |
| B4 | Users module | **Part 3** | |
| B5 | Employees module | **Part 3** | |
| B6 | Journey engine (state machine) | **Part 3** | |
| B7 | Tasks & employee-tasks module | **Part 3** | |
| B8 | Submissions module | **Part 3** | |
| B9 | Approval gates module | **Part 3** | |
| B10 | Notifications & BullMQ workers | **Part 3** | |
| B11 | Reports module | **Part 3** | |
| B12 | Audit module | **Part 3** | |

**Build order within Phase 2:**
1. B1 (database) — other modules depend on this
2. B2 (NestJS foundation) — all modules use these guards/filters
3. B3 (auth) — employees module depends on users, which depends on auth
4. B4 (users)
5. B5 (employees)
6. B6 (journey)
7. B7 (tasks)
8. B8 (submissions)
9. B9 (approval gates)
10. B10 (notifications)
11. B11 (reports)
12. B12 (audit)

**What you'll have after Phase 2:**
- Complete REST API with all endpoints
- Authentication (Google OAuth + Magic Links)
- Database migrations and schema
- Background job workers (BullMQ)
- Full business logic implementation

---

### **Phase 3: Frontend (F1-F13) - 25-30 hours**

| Prompt | Purpose | File | Status |
|--------|---------|------|--------|
| F1 | Next.js foundation & Tailwind | **Part 1** | FIRST (after B2) |
| F2 | Full component library | **Part 3** | |
| F3 | Authentication pages & layouts | **Part 3** | |
| F4 | PNC Navigation & Sidebar shell | **Part 3** | |
| F5 | Employee/Manager/Buddy navigation | **Part 3** | |
| F6 | Shared hooks, types & utilities | **Part 3** | |
| F7 | P&C Dashboard | **Part 2** | |
| F8 | Employee List & Detail (PNC) | **Part 2** | |
| F9 | Task Review System | **Part 2** | |
| F10 | Employee Dashboard | **Part 2** | |
| F11 | Employee Journey & Task Pages | **Part 2** | |

**Build order within Phase 3:**
1. F1 (foundation) — all pages depend on this
2. F2 (components) — all pages use components
3. F3 (auth pages) — needed before other pages can be accessed
4. Then build page groups in parallel:
   - F4, F5, F6 (PNC pages)
   - F7, F8, F9, F13 (Employee pages)
   - F10 (Manager/Buddy pages)
   - F11, F12 (Notifications & Reports)

**What you'll have after Phase 3:**
- Complete Swiss-design user interface
- All role-specific dashboards
- Task submission workflows
- Notification system
- Reports and settings pages
- Responsive design (mobile/tablet/desktop)

---

### **Phase 4: Integration & Testing (I1) - 5-8 hours**

| Prompt | Purpose | File | Status |
|--------|---------|------|--------|
| I1 | API integration & TanStack Query setup | Part 2 | After F3 |

**What you'll have:**
- Frontend-backend communication working
- API hooks for all endpoints
- Loading/error states
- Token refresh logic
- Caching strategy

---

### **Phase 5: Debugging (DEBUG P1-P5) - 5-10 hours**

Use **only when needed**:

| Prompt | Use When | File |
|--------|----------|------|
| DEBUG P1 | Component not rendering correctly | Part 2 |
| DEBUG P2 | API calls failing or wrong data | Part 2 |
| DEBUG P3 | State/props issues | Part 2 |
| DEBUG P4 | Auth or permissions broken | Part 2 |
| DEBUG P5 | Styling or layout wrong | Part 2 |

**How to use debug prompts:**
1. Copy the debug prompt
2. Paste your error message, code, and what you expect
3. AI will diagnose and provide fix

---

### **Phase 6: Deployment (D1) - 2-3 hours**

| Prompt | Purpose | File | Status |
|--------|---------|------|--------|
| D1 | Complete deployment checklist & process | Part 2 | After all phases |

**What you'll have:**
- Backend deployed to Render
- Frontend deployed to Vercel
- Database migrated and seeded
- CI/CD pipeline configured
- Production-ready system

---

## USING THESE PROMPTS WITH AI

### **Setup (First Time Only)**

1. **Install AI Tools:**
   - Download Cursor IDE (best for this project)
   - OR use Claude Code (in claude.ai)
   - OR use Antigravity AI

2. **Prepare Context:**
   - Keep both PRD documents open (already provided)
   - Keep both design system docs open (already provided)
   - Keep this guide open for reference

3. **Create Project Directory:**
   ```bash
   mkdir navgurukul-onboarding
   cd navgurukul-onboarding
   ```

### **Building Each Component**

**The Pattern for Every Prompt:**

1. **Open the Prompt File** (Part 1 or Part 2)
2. **Find the Relevant Prompt** (e.g., P0, B1, F3)
3. **Copy the ENTIRE Prompt** (all sections, all code)
4. **Paste into Your AI Assistant:**
   - In Cursor: Open composer, paste prompt
   - In Claude Code: Use the "Code" button, paste prompt
   - In Antigravity: Create new chat, paste prompt

5. **Provide Context to AI:**
   ```
   [Paste prompt]

   Context files:
   - PRD: [paste relevant section from NavGurukul PRD]
   - Design System: [paste relevant section from design system]
   ```

6. **AI Will Ask Clarifying Questions:**
   - Answer them based on PRD requirements
   - Don't deviate from PRD spec
   - Keep answers concise

7. **Review AI's Output:**
   - Check code matches PRD spec
   - Run commands shown in prompt
   - Fix any errors with:
     ```
     [Show error message]
     Fix this error
     ```

8. **Move to Next Prompt:**
   - After prompt is complete, move to next
   - Most prompts depend on previous ones (follow build order)

### **Example Workflow**

**Day 1: Foundation**
```
Morning:
- Run PROMPT P0 → 2 hours (monorepo setup)
- Run PROMPT P1 → 1 hour (start dev environment)

Afternoon:
- Run PROMPT B1 → 2 hours (database)
- Run PROMPT B2 → 1.5 hours (NestJS foundation)
- Verify: `curl http://localhost:3001/api/v1/health`
```

**Day 2-4: Backend Modules**
```
- B3 (Auth) → 3 hours
- B4 (Users) → 2 hours
- B5 (Employees) → 2 hours
- B6 (Journey) → 3 hours
- ... continue in order ...
```

**Day 5-8: Frontend**
```
- F1 (Foundation) → 2 hours
- F2 (Components) → 3 hours
- F3 (Auth) → 2 hours
- F4-F13 (Pages) → 20 hours total
```

**Day 9: Integration**
```
- I1 (API Integration) → 6 hours
- Test all endpoints
```

**Day 10: Deployment**
```
- D1 (Deployment) → 3 hours
- Deploy to production
```

---

## IMPORTANT RULES

### **Do's:**
✅ Follow build order exactly (later prompts depend on earlier ones)
✅ Complete each prompt fully before moving to next
✅ Test each feature as you build it
✅ Read PRD section references before starting prompt
✅ Ask AI for help with errors using DEBUG prompts
✅ Keep TypeScript strict mode enabled
✅ Use Prisma for all database queries (no raw SQL)
✅ Check that enums match exactly from @navgurukul/types

### **Don'ts:**
❌ Skip foundational prompts (P0, P1, B1, B2, F1, F2)
❌ Change the tech stack (Next.js → Svelte, NestJS → Express, etc.)
❌ Hardcode environment variables in code
❌ Skip database migrations
❌ Add features not in PRD
❌ Use inline styles instead of Tailwind
❌ Ignore TypeScript errors
❌ Change table names or column names from PRD

---

## COMMON ISSUES & SOLUTIONS

### **"Port already in use"**
```bash
# Kill process on port
lsof -i :3001  # Find PID
kill -9 <PID>
```

### **Database connection failed**
```bash
# Check Docker is running
docker ps

# Restart containers
docker-compose restart

# Check logs
docker logs navgurukul-postgres
```

### **TypeScript errors**
```bash
# Check strict mode
pnpm tsc --noEmit --strict

# Fix common issues:
# - Add types: User extends { role: string }
# - Non-null assertion: user!.role
# - Optional chaining: user?.role
```

### **API not responding**
```bash
# Check backend is running
curl http://localhost:3001/api/v1/health

# Check for console errors
# Check .env file exists

# Check node_modules
rm -rf apps/api/node_modules && pnpm install
```

### **Frontend not loading**
```bash
# Check frontend dev server
curl http://localhost:3000

# Check for Next.js build errors
pnpm --filter web build

# Clear Next.js cache
rm -rf apps/web/.next && pnpm dev
```

### **Tailwind styles not applied**
```bash
# Rebuild Tailwind
pnpm --filter web build

# Check class name is in content: [] in tailwind.config.ts

# Verify class is generating CSS:
# DevTools → Styles → search for your class
```

### **Feature X doesn't work**
1. **Check PRD:** Is it in PRD Section 3 (Functional Requirements)?
2. **Check Prompt:** Which prompt implements this feature?
3. **Check Code:** Is the code complete and correct?
4. **Use DEBUG Prompt:** Paste error + code to AI for diagnosis

---

## TESTING CHECKLIST

After each phase, run these tests:

### **After Phase 1 (Foundation)**
- [ ] pnpm install succeeds
- [ ] pnpm tsc --noEmit has no errors
- [ ] docker-compose up -d works
- [ ] docker ps shows postgres and redis
- [ ] pnpm dev starts both frontend and backend

### **After Phase 2 (Backend)**
- [ ] All migrations run: pnpm --filter api prisma migrate dev
- [ ] Database seeded: 9 tasks in database
- [ ] All endpoints respond: curl http://localhost:3001/api/v1/health
- [ ] No TypeScript errors: pnpm tsc --noEmit
- [ ] All tests pass: pnpm test

### **After Phase 3 (Frontend)**
- [ ] No console errors: browser DevTools Console tab clean
- [ ] All pages load: http://localhost:3000/[any page]
- [ ] Tailwind styles applied: inspect element has correct styles
- [ ] Responsive design works: mobile/tablet/desktop
- [ ] No TypeScript errors: pnpm tsc --noEmit

### **After Phase 4 (Integration)**
- [ ] API calls work: check Network tab
- [ ] Loading states show
- [ ] Error states show
- [ ] Token refresh works: 401 → retry with new token
- [ ] Data flows frontend → backend → database

### **After Phase 5 (Deployment)**
- [ ] Backend deployed to Render
- [ ] Frontend deployed to Vercel
- [ ] Database migrated
- [ ] All endpoints responding
- [ ] No errors in Sentry
- [ ] Lighthouse score > 80

---

## ESTIMATED TIMELINE

| Phase | Prompts | Hours | Days |
|-------|---------|-------|------|
| 1. Foundation | P0-P1 | 3 | 1 |
| 2. Backend | B1-B12 | 22 | 3-4 |
| 3. Frontend | F1-F13 | 28 | 4-5 |
| 4. Integration | I1 | 7 | 1 |
| 5. Testing/Debug | Manual | 8 | 1 |
| 6. Deployment | D1 | 3 | 1 |
| **TOTAL** | **52 prompts** | **71 hours** | **11-13 days** |

**With 8 hours/day development:** ~2 weeks  
**With 4 hours/day development:** ~4 weeks

---

## SUPPORT RESOURCES

### **When You Need Help:**

1. **Prompt-Specific Questions:**
   - Re-read the prompt's CONTEXT section
   - Check the PRD section it references
   - Use AI to clarify: "What does this part mean?"

2. **Code Errors:**
   - Use DEBUG prompts in Part 2
   - Show exact error message
   - Show the code causing error
   - Show what you expect to happen

3. **Architecture Questions:**
   - Check PRD Section 7 (Project Structure)
   - Check PRD Section 1 (Product Overview)
   - Ask AI: "Should X be in component or service?"

4. **Design Questions:**
   - Check PRD Section 4 (UI/UX Design)
   - Check design-system document (Swiss International Style)
   - Ask AI: "Does this component match Swiss style?"

5. **Database Questions:**
   - Check PRD Section 6 (Database Schema)
   - Use `pnpm exec prisma studio` to verify data
   - Ask AI: "Why isn't this query returning data?"

---

## AFTER DEPLOYMENT: NEXT STEPS

Once you've deployed, the platform is **live**. Next steps:

1. **User Testing:** Have P&C team test workflows
2. **Bug Fixes:** Use DEBUG prompts to fix reported issues
3. **Performance Optimization:** Monitor Lighthouse, API response times
4. **Feature Additions:** Any new features should follow same prompt pattern
5. **Documentation:** Update API docs, user docs
6. **Training:** Train P&C team on platform

---

## STAYING ON TRACK

### **Minimum Daily Checklist**
- [ ] All TypeScript errors fixed (pnpm tsc --noEmit)
- [ ] All tests passing (pnpm test)
- [ ] No console errors (DevTools)
- [ ] Code committed to git (git commit)
- [ ] Logged progress (what was built, what's next)

### **Weekly Sync**
- [ ] Review which prompts completed
- [ ] Check estimated vs actual time
- [ ] Identify blockers
- [ ] Plan next week

### **Red Flags to Watch**
- ❌ Skipping foundational prompts
- ❌ Deviating from PRD spec
- ❌ Ignoring TypeScript errors
- ❌ Not testing as you build
- ❌ Missing database migrations
- ❌ Changing architecture without documenting

---

## CONTACTS & ESCALATION

**This project is self-contained.** All questions should be answerable by:
1. Reading relevant PRD section
2. Using DEBUG prompts
3. Asking AI assistant

**If truly stuck:**
- Review the failing component from scratch
- Follow the prompt exactly as written
- Ask AI: "Walk me through this step by step"

---

## SUCCESS CRITERIA

Your implementation is **complete** when:

✅ All 52 prompts executed successfully  
✅ All TypeScript strict mode checks pass  
✅ All Jest tests pass (>80% coverage)  
✅ All Playwright e2e tests pass  
✅ No console errors in any page  
✅ Lighthouse score >80  
✅ Responsive design works (mobile/tablet/desktop)  
✅ API endpoints all working (verified in Postman)  
✅ Database migrations run successfully  
✅ Deployed to Render + Vercel  
✅ All PRD requirements implemented  
✅ All DEBUG scenarios resolved  

---

## FINAL NOTES

This guide represents **2 weeks of structured AI-assisted development**. By following the prompts exactly:

- You'll avoid architectural mistakes
- You'll implement features correctly first time
- You'll have a production-ready platform
- You'll understand the codebase fully

**The key is:** Trust the process, follow the order, and use DEBUG prompts when stuck.

---

**Happy building! 🚀**

**Next:** Start with NAVGURUKUL_PROMPTS_PART_1.md, Prompt P0
