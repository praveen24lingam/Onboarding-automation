import { BarChart2, CheckCircle, Heart, Shield, User } from 'lucide-react'

const stages = [
  {
    number: '01',
    title: 'PRE-BOARDING',
    description: 'Credentials, welcome emails, preparation tasks',
    color: 'bg-violet-100 text-violet-700',
  },
  {
    number: '02',
    title: 'JOINING DAY',
    description: 'Manager connect, checklist, access setup',
    color: 'bg-pink-100 text-pink-600',
  },
  {
    number: '03',
    title: 'WARM ONBOARDING',
    description: 'Values, buddy connect, org overview',
    color: 'bg-amber-100 text-amber-600',
  },
  {
    number: '04',
    title: 'INDUCTION',
    description: 'AI fluency, campus visit, final challenge',
    color: 'bg-emerald-100 text-emerald-600',
  },
  {
    number: '05',
    title: 'COMPLETED',
    description: 'Sign-off, full access, journey archived',
    color: 'bg-violet-100 text-violet-700',
  },
]

const roles = [
  {
    title: 'P&C',
    description: 'Track all journeys, review submissions, manage employees',
    icon: Shield,
    bar: 'bg-violet-600',
    iconBox: 'bg-violet-100 text-violet-700',
  },
  {
    title: 'Employee',
    description: 'Complete tasks, submit work, see your next step instantly',
    icon: User,
    bar: 'bg-pink-500',
    iconBox: 'bg-pink-100 text-pink-600',
  },
  {
    title: 'Manager',
    description: "Monitor your team's onboarding progress in real time",
    icon: BarChart2,
    bar: 'bg-amber-400',
    iconBox: 'bg-amber-100 text-amber-600',
  },
  {
    title: 'Buddy',
    description: 'Support your assigned employee through every stage',
    icon: Heart,
    bar: 'bg-emerald-500',
    iconBox: 'bg-emerald-100 text-emerald-600',
  },
]

const features = [
  'Auto task assignment on employee creation',
  'Magic link login for pre-joining employees',
  'Real-time escalation when tasks are overdue',
  'Approval gates before stage advancement',
  'File, link, and text submissions supported',
  'Full audit trail for every action',
]

export default function Home() {
  return (
    <main className="min-h-screen bg-[#F5F3FF] font-sans text-[#1E1B4B]">
      <style>
        {`
          .soft-page {
            background: #F5F3FF;
          }
          .soft-transition {
            transition: all 200ms ease;
          }
        `}
      </style>

      <section className="soft-page relative min-h-screen overflow-hidden px-4 pb-16 pt-4 sm:px-6 lg:px-8">
        <div className="pointer-events-none absolute left-[-200px] top-[-100px] h-[600px] w-[600px] rounded-full bg-[#7C3AED] opacity-[0.08] blur-[80px]" />
        <div className="pointer-events-none absolute bottom-[-100px] right-[-100px] h-[500px] w-[500px] rounded-full bg-[#7C3AED] opacity-[0.06] blur-[60px]" />

        <nav className="relative z-20 mx-auto mt-4 flex max-w-6xl items-center justify-between rounded-2xl border border-gray-100 bg-white px-6 py-3 shadow-sm">
          <div className="text-xl font-bold text-violet-700">
            NavGurukul
          </div>
          <div className="hidden items-center gap-8 text-sm font-medium text-gray-500 md:flex">
            <a href="#about" className="hover:text-violet-700">Home</a>
            <a href="#about" className="hover:text-violet-700">About</a>
            <a href="#process" className="hover:text-violet-700">How It Works</a>
            <a href="#roles" className="hover:text-violet-700">Roles</a>
          </div>
          <a
            href="/login"
            className="soft-transition rounded-full bg-violet-600 px-5 py-2 text-sm font-semibold text-white hover:bg-violet-700 hover:shadow-lg"
          >
            Login →
          </a>
        </nav>

        <div id="about" className="relative z-10 mx-auto flex max-w-6xl flex-col items-center pt-24 text-center md:pt-28">
          <div className="rounded-full bg-violet-100 px-4 py-1.5 text-xs font-semibold text-violet-700">
            ✦ Internal Platform · NavGurukul
          </div>

          <h1 className="mt-7 text-5xl font-extrabold leading-tight text-indigo-950 md:text-7xl">
            <span className="block">The complete</span>
            <span className="block text-violet-700">onboarding</span>
            <span className="block">platform.</span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-lg font-normal leading-8 text-gray-500">
            One platform for P&C, Managers, Buddies and Employees. Zero spreadsheets. Zero confusion.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href="/login"
              className="soft-transition rounded-full bg-violet-600 px-8 py-3.5 font-semibold text-white shadow-[0_4px_14px_rgba(124,58,237,0.4)] hover:-translate-y-0.5 hover:bg-violet-700 hover:shadow-[0_8px_22px_rgba(124,58,237,0.45)]"
            >
              Get Started →
            </a>
            <a
              href="#process"
              className="soft-transition rounded-full border border-violet-200 bg-white px-8 py-3.5 font-semibold text-violet-700 hover:bg-violet-50"
            >
              See How It Works
            </a>
          </div>

          <div className="mx-auto mt-12 w-full max-w-2xl rounded-2xl border border-gray-100 bg-white p-5 text-left shadow-xl md:p-6">
            <div className="flex flex-col gap-3 border-b border-gray-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-lg font-bold text-indigo-950">Onboarding Dashboard</h2>
              <span className="w-fit rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-600">
                Active
              </span>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-gray-100 bg-violet-50/60 p-4">
                <div className="font-bold text-indigo-950">Ananya Singh</div>
                <div className="mt-1 text-sm text-gray-500">Warm Onboarding</div>
                <div className="mt-4 h-2 rounded-full bg-violet-100">
                  <div className="h-full w-[60%] rounded-full bg-violet-600" />
                </div>
              </div>
              <div className="rounded-2xl border border-gray-100 bg-emerald-50/70 p-4">
                <div className="font-bold text-indigo-950">Rahul Verma</div>
                <div className="mt-1 text-sm text-gray-500">Joining Day</div>
                <div className="mt-4 h-2 rounded-full bg-emerald-100">
                  <div className="h-full w-[30%] rounded-full bg-emerald-600" />
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <span className="rounded-full bg-violet-100 px-4 py-2 text-center text-sm font-semibold text-violet-700">9 Tasks</span>
              <span className="rounded-full bg-emerald-100 px-4 py-2 text-center text-sm font-semibold text-emerald-600">5 Stages</span>
              <span className="rounded-full bg-amber-100 px-4 py-2 text-center text-sm font-semibold text-amber-600">4 Roles</span>
            </div>
          </div>
        </div>
      </section>

      <section className="-mt-8 px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-4xl grid-cols-2 rounded-2xl border border-gray-100 bg-white shadow-sm md:grid-cols-4">
          {[
            ['9', 'Tasks'],
            ['5', 'Stages'],
            ['4', 'Roles'],
            ['0', 'Spreadsheets'],
          ].map(([value, label], index) => (
            <div
              key={label}
              className={`p-6 text-center ${index !== 3 ? 'md:border-r md:border-gray-100' : ''} ${index % 2 === 0 ? 'border-r border-gray-100 md:border-r' : ''}`}
            >
              <div className="text-4xl font-bold text-violet-700">{value}</div>
              <div className="mt-1 text-sm text-gray-500">{label}</div>
            </div>
          ))}
        </div>
      </section>

      <section id="process" className="bg-[#F5F3FF] px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-violet-700">THE PROCESS</p>
          <h2 className="mt-3 text-4xl font-bold text-indigo-950">From Offer to Onboarded.</h2>
          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-5">
            {stages.map((stage) => (
              <article
                key={stage.number}
                className="soft-transition rounded-2xl border border-gray-100 bg-white p-5 text-left shadow-sm hover:-translate-y-1 hover:shadow-[0_10px_25px_rgba(124,58,237,0.12)]"
              >
                <div className={`mb-6 flex h-12 w-12 items-center justify-center rounded-full text-sm font-bold ${stage.color}`}>
                  {stage.number}
                </div>
                <h3 className="font-bold text-indigo-950">{stage.title}</h3>
                <p className="mt-3 text-sm leading-6 text-gray-500">{stage.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="roles" className="bg-white px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-violet-700">FOR EVERYONE</p>
            <h2 className="mx-auto mt-3 max-w-2xl text-4xl font-bold text-indigo-950">
              Built for every person in the journey.
            </h2>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {roles.map((role) => {
              const Icon = role.icon

              return (
                <article
                  key={role.title}
                  className="soft-transition relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-6 pl-8 shadow-sm hover:-translate-y-1 hover:shadow-[0_10px_25px_rgba(124,58,237,0.12)]"
                >
                  <div className={`absolute bottom-0 left-0 top-0 w-1 ${role.bar}`} />
                  <div className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl ${role.iconBox}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-indigo-950">{role.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-gray-500">{role.description}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="bg-[#F5F3FF] px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-violet-700">WHAT YOU GET</p>
            <h2 className="mt-3 text-4xl font-bold text-indigo-950">Everything built in.</h2>
            <p className="mt-8 text-3xl font-bold leading-tight text-indigo-950">
              No follow-up emails. No lost data. No guessing.
            </p>
          </div>
          <ul className="space-y-4">
            {features.map((feature) => (
              <li key={feature} className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-700">
                  <CheckCircle className="h-5 w-5" />
                </span>
                <span className="font-medium text-indigo-950">{feature}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-[#F5F3FF] px-4 py-20 sm:px-6 lg:px-8">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 to-violet-800 px-6 py-16 text-center shadow-xl md:px-12">
          <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
          <div className="relative z-10">
            <h2 className="text-4xl font-extrabold text-white">Ready to fix onboarding?</h2>
            <p className="mt-4 text-lg text-white/70">Log in with your NavGurukul Google account.</p>
            <a
              href="/login"
              className="soft-transition mt-8 inline-block rounded-full bg-white px-8 py-3.5 font-semibold text-violet-700 shadow-lg hover:-translate-y-0.5 hover:bg-violet-50 hover:shadow-xl"
            >
              Login with Google →
            </a>
          </div>
        </div>
      </section>

      <footer className="border-t border-gray-100 bg-white px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="font-bold text-violet-700">NavGurukul</div>
            <div className="mt-1 text-sm text-gray-400">Internal use only.</div>
          </div>
          <div className="text-sm text-gray-400">Built by NavGurukul P&C Team · 2025</div>
        </div>
      </footer>
    </main>
  )
}
