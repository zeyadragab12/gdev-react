import { Link } from 'react-router-dom';

// DEV ONLY: landing page that links to every editing tool. Never part of a production build.
const GROUPS = [
  {
    title: 'Master plans',
    tools: [
      { to: '/dev/masterplan-editor', name: 'Master plan editor', desc: 'Crop and edit master-plan images. Saves into public/images/phases.' },
      { to: '/dev/masterplan-styles', name: 'Master plan styles', desc: 'Try image treatment, phase shapes, pins and frame looks.' },
      { to: '/dev/calibrate', name: 'Calibrate', desc: 'Line a master plan up with the satellite map.' },
    ],
  },
  {
    title: 'Maps',
    tools: [
      { to: '/dev/zones', name: 'Destination zones', desc: 'Draw a highlighted area over a destination (e.g. Cairo) and choose how it looks. Replaces the dot.' },
      { to: '/dev/home-map-styles', name: 'Home map styles', desc: 'Try Mapbox styles, pins and labels for the home-page project map.' },
    ],
  },
  {
    title: 'Content',
    tools: [
      { to: '/dev/projects', name: 'Project editor', desc: 'Edit project data.' },
    ],
  },
  {
    title: 'Live site',
    tools: [
      { to: '/', name: 'Home', desc: 'Back to the public website.' },
      { to: '/community', name: 'Communities', desc: 'All projects.' },
      { to: '/contact', name: 'Contact', desc: 'Enquiry page.' },
    ],
  },
];

export default function DevHub() {
  return (
    <div className="min-h-screen bg-black text-white px-5 md:px-16 py-16 md:py-24">
      <div className="max-w-[1100px] mx-auto">
        <div className="text-[11px] font-semibold tracking-[0.28em] uppercase text-muted mb-4">G Developments &middot; Dev tools</div>
        <h1 className="text-[34px] md:text-[56px] leading-[1.08] tracking-tight">Editor hub</h1>
        <p className="mt-5 max-w-[620px] text-[15px] leading-[1.7] text-muted">
          Every editing tool in one place. These pages only exist while the dev server is running and are not part of the published site.
        </p>

        <div className="mt-14 flex flex-col gap-14">
          {GROUPS.map((g) => (
            <section key={g.title}>
              <h2 className="text-[11px] font-semibold tracking-[0.28em] uppercase text-muted pb-3 mb-5 border-b border-glass">{g.title}</h2>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {g.tools.map((t) => (
                  <li key={t.to}>
                    <Link
                      to={t.to}
                      className="group flex h-full items-start justify-between gap-6 border border-glass-strong p-6 transition-colors hover:border-champagne"
                    >
                      <span>
                        <span className="block text-[18px] font-bold">{t.name}</span>
                        <span className="block mt-2 text-[14px] leading-[1.6] text-muted">{t.desc}</span>
                        <span className="block mt-3 text-[11px] tracking-[0.14em] text-muted/80">{t.to}</span>
                      </span>
                      <span aria-hidden="true" className="text-[20px] transition-transform group-hover:translate-x-1">&rarr;</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
