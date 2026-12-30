// EVERYTHING A BUILDER CHANGES IS IN THIS FILE.
// Leave a value empty ('' or []) and the page hides it. Never put keys, passwords or private addresses here: visitors can read this file.
window.SITE = {
  name: 'Custom Home Journey',
  logo: { src: '../chj/logo.webp', width: 1086, height: 362, alt: 'Custom Home Journey' },       // transparent, for dark backgrounds
  logoAlternate: { src: 'img/logo-charcoal.jpg', alt: 'Custom Home Journey' },               // charcoal background, shown if the reveal video cannot play

  // Logo reveal. To replace it, put a new silent MP4 in site/reveal/ and change these lines. `on: false` turns it off.
  reveal: { on: false, video: 'reveal/logo-reveal.mp4', background: '#454243', skip: 'Skip intro' },

  colors: { black: '#080808', charcoal: '#141414', elevated: '#1C1C1C', gold: '#D8B878', champagne: '#E4D0A6', text: '#F5F2EC', soft: '#A8A39A' },
  fonts: { display: '"Playfair Display", Georgia, serif', body: 'Figtree, system-ui, sans-serif' },

  // Which sections appear. Testimonials also stay hidden until there is at least one real one.
  show: { comparison: true, process: true, portfolio: true, about: true, testimonials: true, faq: true, closing: true, inquiry: true },

  nav: [['Home', '#top'], ['The Journey', '#journey'], ['Our Process', '#process'], ['Our Work', '#work'], ['About', '#about'], ['FAQs', '#faqs']],
  action: 'Start Your Dream',

  // THE FILM'S WORDS. None of them are part of the video, so change them freely. Leave one empty ('') and that scene plays without words.
  // When each one appears is set in film-config.js.
  hero: {
    headline: 'It starts with a dream.',
    text: ['“What if we could wake up to this view every morning?”'],
    captions: {
      napkin: 'Sometimes, all it takes is a napkin.',
      blueprints: 'Your dream becomes a plan.',
      approval: 'Let’s build it.',
      rendering: 'And suddenly, you can see it.',
      land: 'The perfect place to call home.',
      ground: 'It begins.',
      framing: 'You can finally walk through it.',
      exploded: '',
      finishes: 'Every detail. Yours.',
      kitchen: 'Where everyone gathers.',
      finished: 'Welcome home.',
      enter: '',
      view: '“Imagine waking up to this.”',
      fireside: '',
      question: 'What would you put on a napkin?'
    },
    buttonOn: 'question',                                        // the scene that also shows the button. Its text is `action` above
    skip: 'Skip the journey',
    // read aloud to visitors who cannot see the film
    description: 'Two cups of coffee and a napkin on a table by a window with a lake view. A pencil sketch on the napkin becomes a set of five blueprint sheets: cover, floor plan, arrival elevation, lake and side elevations, and section. The plan is signed, and the signed drawing turns into a rendering of the finished lodge. On the empty land above the lake come stakes, a foundation, a frame and a log lodge, which lifts apart into layers and closes again. Timber, stone, floors, cabinets, counters and lights finish its kitchen. The view moves through the front door and the great room to a deck above the lake, then rests beside the fire, where two cups of coffee stand on the table by two armchairs. It ends at the first table with an empty napkin.'
  },

  comparison: {
    title: 'Designed around the way you live.',
    text: 'Every choice shapes the way your home feels. From the materials beneath your feet to the view beyond your windows, make it unmistakably yours.',
    before: { src: 'img/kitchen-conventional.jpg?v=5', alt: 'The lodge kitchen as a conventional new build, with white cabinets, white tile and a small white island', label: 'Conventional design' },
    after: { src: 'img/kitchen-yours.jpg?v=5', alt: 'The same kitchen made personal, with a river stone hearth around the range, dark green cabinets, a long timber island and iron lanterns', label: 'Your vision' },
    slider: 'Compare the conventional design with your vision', hint: 'Drag to compare. The same room and the same view, designed two ways.',
    loading: 'Loading both kitchens…', failed: 'The kitchens did not load.', retry: 'Try again'
  },

  process: {
    title: 'Dream. Design. Build. Live.',
    steps: [['Dream', 'Begin with the way you want to live.'], ['Design', 'Turn your ideas into a thoughtful architectural plan.'], ['Build', 'Bring the details together through craftsmanship and care.'], ['Live', 'Step into a home that feels unmistakably yours.']]
  },

  portfolio: {
    title: 'A home shaped by its place.',
    note: 'This is a demonstration home created for Custom Home Journey. It is not a completed client project.',
    items: [
      { src: 'img/work-arrival.jpg', alt: 'Log and stone lodge at twilight with lit windows, a lake and mountains behind it', title: 'Arrival', text: 'Log, timber and river stone, set low between the trees.' },
      { src: 'img/work-great-room.jpg', alt: 'Great room with a stone fireplace, log walls and tall windows facing the lake', title: 'Great room', text: 'One tall room, a fire, and the lake at the end of it.' },
      { src: 'img/work-kitchen.jpg', alt: 'The lodge kitchen with a river stone hearth, a long timber island, green cabinets and iron lanterns', title: 'Kitchen', text: 'River stone, timber and iron, carried in from the great room.' },
      { src: 'img/work-lake.jpg', alt: 'The lake side of the lodge with a covered porch, a deck and stone steps', title: 'Lake side', text: 'Porches and a deck that keep daily life close to the water.' },
      { src: 'img/work-deck.jpg', alt: 'Two wooden chairs on the deck looking over the lake to snow-topped mountains', title: 'The view', text: 'The reason the home sits exactly where it does.' }
    ]
  },

  // Builder introduction. Fill in what is true for this builder. Empty lines are hidden.
  about: {
    title: 'The right home begins with the right people.',
    text: 'You will spend months with the people who design and build your home. Choose people who listen first, explain clearly and care about the small decisions as much as the large ones.',
    image: { src: 'img/about-table.jpg', alt: 'A wooden table by a window with two mugs, a napkin and a pencil, looking out to a lake' },
    builder: { name: '', biography: '', portrait: { src: '', alt: '' }, credentials: [], serviceArea: '' }
  },

  // Real testimonials only: { quote: '', name: '', project: '' }
  testimonials: { title: 'From the people who live there.', items: [] },

  faq: {
    title: 'Before you begin.',
    items: [
      ['Where do I begin?', 'Begin with how you want to live. Think about your mornings, who gathers at your table, and what you want to see from the window. A rough sketch and a few pictures you love are enough for a first conversation.'],
      ['Do I need to own land first?', 'Not always. Some people start with land and others start with an idea. If you are still looking, it helps to talk early, because slope, access, utilities and local rules can all shape the design and the cost.'],
      ['Can I bring my own plans?', 'Often, yes. Existing plans can be a good starting point. They usually need a review for the site, local building rules and your budget before anyone can build from them.'],
      ['How does the design process work?', 'It usually moves from conversation to sketches, then to floor plans and detailed drawings. You review each stage, so the large decisions are settled before construction starts.'],
      ['How are construction costs determined?', 'Size, site conditions, materials, level of detail and local labor all matter. A reliable number comes from a defined design, so be careful with any firm price given before one exists.'],
      ['How long does a custom home take?', 'It depends on the design, the site, permits, weather and material lead times. Ask for a schedule based on your own project, and ask what could change it.'],
      ['How do I get started?', 'Tell us what you have been imagining. Share where you would like to build, whether you have land, and what matters most to you.']
    ]
  },

  closing: {
    title: 'What would you put on a napkin?',
    text: 'Tell us what you’ve been imagining. The first conversation is where your custom home begins.',
    image: { src: 'img/closing-napkin.jpg', alt: 'A pencil drawing of the lodge, the lake and the mountains on a napkin' }
  },

  // Where messages go is set in Cloudflare, not here. See docs/CUSTOMIZE.md.
  inquiry: {
    title: 'Start your dream.', endpoint: '/api/inquiry', privacy: 'privacy.html', send: 'Send',
    notConnected: 'This is a demonstration. The form is not connected yet, so messages are not sent or saved.',
    sent: 'Thank you. In this demonstration it went to the sample inbox and nowhere else.', failed: 'Your message was not sent. Please try again.',
    turnstileSiteKey: '',                                         // optional: Cloudflare Turnstile spam check. The site key is public; its secret goes in Cloudflare as TURNSTILE_SECRET
    errors: { summary: 'Your message was not sent. Please check the marked boxes.', name: 'Please enter your name.', email: 'Please enter your email address.', emailShape: 'Please check your email address. It should look like name@example.com.', dream: 'Please tell us a little about your home.',
      fast: 'Your message was not sent. Please wait a moment and press Send again.', limit: 'Your message was not sent. Too many messages came from this connection. Please try again in an hour.', check: 'Your message was not sent. Please complete the spam check and try again.' }
  },

  contact: { phone: '', email: '', address: '', serviceArea: '' },
  social: [],                                                     // [['Instagram', 'https://…']]
  legal: [['Privacy', 'privacy.html']],
  copyright: '© 2026 Custom Home Journey',

  // After changing seo, run: node tools/head.mjs   (deploy.sh also runs it)
  seo: {
    title: 'Custom Home Journey | It starts with a dream',
    description: 'Follow a custom home from a sketch on a napkin to the finished front door, one scroll at a time.',
    url: '', image: 'img/share.jpg', imageAlt: 'A log and stone lodge beside a mountain lake',
    index: false                                                  // false keeps the site out of search engines
  }
};
