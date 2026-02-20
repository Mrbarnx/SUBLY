import SublyLogo from './components/SublyLogo.jsx'

const whatsappLink = 'https://wa.me/message/WYN2T2XDID7IM1'

const ComingSoonPage = ({ intent = 'signup' }) => {
  const isLoginIntent = intent === 'login'
  const title = isLoginIntent ? 'Login Is Coming Soon' : 'Sign Up Is Coming Soon'

  return (
    <div className="subly-page min-h-screen bg-[#0E1117] text-white selection:bg-primary/30">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-16">
        <a className="inline-flex items-center mb-10" href="/" aria-label="Back to Subly home">
          <SublyLogo />
        </a>

        <div className="card-hover glass rounded-3xl p-8 sm:p-12">
          <p className="text-primary text-xs font-bold tracking-[0.18em] uppercase mb-4">Coming Soon</p>
          <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight mb-6">
            {title}
          </h1>
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed mb-8">
            We are finalizing a better account experience for Subly users. While this is being prepared, our team can
            help you directly with setup, tools availability, and pricing through WhatsApp.
          </p>

          <div className="space-y-4 mb-10 text-slate-200">
            <p className="flex items-start gap-3">
              <span className="material-symbols-rounded text-primary">task_alt</span>
              Get instant access support and product guidance.
            </p>
            <p className="flex items-start gap-3">
              <span className="material-symbols-rounded text-primary">task_alt</span>
              Receive updates when login/sign-up officially launches.
            </p>
            <p className="flex items-start gap-3">
              <span className="material-symbols-rounded text-primary">task_alt</span>
              Speak directly with support between 9AM and 9PM (WAT).
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <a
              className="button-lift inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-gradient-to-r from-primary to-accent-purple text-white font-bold"
              href={whatsappLink}
              target="_blank"
              rel="noreferrer"
            >
              Reach Us on WhatsApp
            </a>
            <a
              className="button-lift inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-white/5 border border-white/15 text-white font-semibold"
              href="/"
            >
              Back to Homepage
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ComingSoonPage
