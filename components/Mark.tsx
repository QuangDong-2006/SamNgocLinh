export default function Mark(){
  return <svg width="54" height="52" viewBox="0 0 60 58" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <path d="M30 54V23M30 44C15 24 30 10 30 10S44 25 30 44Z"/>
    {[-1,1].map((s)=><g key={s} transform={'translate(30 0) scale('+s+' 1)'}><path d="M0 45Q-22 43-24 17Q-7 19 0 45M0 45Q-11 36-19 25M0 45Q-15 33-28 39Q-16 53 0 45ZM0 48Q-6 55-13 53M-6 13L-10 8M-11 15L-16 12" /><circle cx="-11.6" cy="5.8" r="1.8" fill="currentColor"/><circle cx="-18.8" cy="10.7" r="1.4" fill="currentColor"/></g>)}
    <circle cx="30" cy="3.5" r="2" fill="currentColor"/>
  </svg>
}
