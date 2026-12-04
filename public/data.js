// All week specific text sits here. Accepted answers do not: they stay on the server.
export const VAR = { week: 14, title: 'Task and project coordination', maxShifts: 3, idleMs: 600000, doingLimit: 3 };

const WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
// Day 1 is Monday of week 1. Day 15 is Friday of week 3. Day 16 is the event Saturday.
export const dayLabel = (n) => (n === 16 ? 'Sat, event day' : `${WD[(n - 1) % 5]}, Day ${n}`);
export const DAY_OPTS = Array.from({ length: 16 }, (_, i) => ({ id: String(i + 1), t: dayLabel(i + 1) }));
export const REVIEW_OPTS = DAY_OPTS.slice(1, 10);
export const MEET_OPTS = [6, 7, 8, 10].map((n) => ({ id: String(n), t: dayLabel(n) }));

export const SCREENS = [
  { id: 's1', tab: 'Day 1', chip: 'Mon, Day 1' },
  { id: 's2', tab: 'Days 2 to 5', chip: 'Days 2 to 5' },
  { id: 's3', tab: 'Days 6 to 10', chip: 'Days 6 to 10' },
  { id: 's4', tab: 'Day 10', chip: 'Fri, Day 10' },
];

export const COLS = [
  { id: 'todo', t: 'To do' },
  { id: 'doing', t: 'Doing' },
  { id: 'blocked', t: 'Blocked' },
  { id: 'done', t: 'Done' },
];

export const PEOPLE = {
  ngozi: { name: 'Ngozi Eze', av: 'av-ngozi-v1.svg' },
  okoro: { name: 'Mrs Okoro', av: 'av-okoro-v1.svg' },
  hall: { name: 'Hall manager', av: 'av-hall-v1.svg' },
  caterer: { name: 'Tonye\u2019s Kitchen', av: 'av-caterer-v1.svg' },
  supplier: { name: 'Chair cover supplier, Aba', ini: 'AS' },
  adeyemi: { name: 'Mr Adeyemi', ini: 'MA' },
};
export const WAIT_OPTS = [
  { id: 'hall', t: 'Hall manager' }, { id: 'caterer', t: 'Tonye\u2019s Kitchen' }, { id: 'okoro', t: 'Mrs Okoro' },
  { id: 'supplier', t: 'Chair cover supplier, Aba' }, { id: 'adeyemi', t: 'Mr Adeyemi' }, { id: 'ngozi', t: 'Ngozi' },
];

export const CARDS = [
  { id: 'c1', icon: 'pushpin', short: 'Hall booking', title: 'Confirm the hall booking and the Friday setup time with the hall manager' },
  { id: 'c2', icon: 'plate', short: 'Caterer menu and quote', title: 'Chase the caterer for the final menu and quote' },
  { id: 'c3', icon: 'receipt', short: 'Deposit invoice', title: 'Send the deposit invoice to Mrs Okoro' },
  { id: 'c4', icon: 'plug', short: 'Generator', title: 'Book a generator for Saturday' },
  { id: 'c5', icon: 'truck', short: 'Chair covers', title: 'Order chair covers from the supplier in Aba' },
  { id: 'c6', icon: 'memo', short: 'Guest count', title: 'Send the final guest count to the caterer by Wednesday of week 2' },
  { id: 'c7', icon: 'speech', short: 'Mr Adeyemi reply', title: 'Reply to Mr Adeyemi about a late setup last month' },
  { id: 'c8', icon: 'chair', short: 'Seating plan', title: 'Finish the seating plan ASAP' },
  { id: 'cu', icon: 'warning', short: 'Urgent quote', title: 'Send a quote for a second event (naming ceremony, Mrs Wike)', urgent: true },
];


export const TYPE_OPTS = [{ id: 'hard', t: 'Hard' }, { id: 'soft', t: 'Soft' }];
export const PRI_OPTS = [{ id: 'must', t: 'Must' }, { id: 'should', t: 'Should' }, { id: 'could', t: 'Could' }];
export const BLOCK_OPTS = [{ id: 'third', t: 'Third party' }, { id: 'client', t: 'Client' }, { id: 'access', t: 'Access' }, { id: 'decision', t: 'Decision' }, { id: 'unclear', t: 'Unclear request' }, { id: 'capacity', t: 'Capacity' }, { id: 'tool', t: 'Tool or power' }];

export const DONE_OPTS = {
  c1: [['d1', 'Hall manager agreed to the booking on a phone call'], ['d2', 'Booking request sent to the hall office'], ['d3', 'Hall manager\u2019s reply confirms the date and the Friday setup time'], ['d4', 'Booking marked as confirmed on our event sheet']],
  c2: [['d1', 'Tonye\u2019s Kitchen says the menu is nearly ready'], ['d2', 'Final menu and quote received and checked against Ngozi\u2019s brief'], ['d3', 'Request for the menu sent to Tonye\u2019s Kitchen'], ['d4', 'Caterer confirmed by phone that the quote is coming']],
  c3: [['d1', 'Invoice sent to Mrs Okoro with a copy to Ngozi'], ['d2', 'Invoice drafted and saved for Ngozi to review'], ['d3', 'Mrs Okoro told by phone that the invoice is coming'], ['d4', 'Mrs Okoro replies to confirm she has the invoice']],
  c4: [['d1', 'Three hire companies contacted for prices'], ['d2', 'Hire company says it can hold a generator for Saturday'], ['d3', 'Generator added to the event checklist'], ['d4', 'Hire company\u2019s confirmation shows size, fuel and delivery time']],
  c5: [['d1', 'Supplier\u2019s order confirmation shows 250 covers and a delivery date'], ['d2', 'Order for 250 covers sent to the supplier'], ['d3', 'Supplier says the covers will ship this week'], ['d4', 'Part payment made to the supplier']],
  c6: [['d1', 'Final count of 250 sent to Tonye\u2019s Kitchen'], ['d2', 'Count agreed with Mrs Okoro on a call'], ['d3', 'Tonye\u2019s Kitchen acknowledges the final count'], ['d4', 'Count entered in the planning sheet']],
  c7: [['d1', 'Reply drafted for Ngozi to read'], ['d2', 'Reply sent after Ngozi approves the wording'], ['d3', 'Mr Adeyemi acknowledges the apology'], ['d4', 'Ngozi has spoken to Mr Adeyemi']],
  c8: [['d1', 'Layout finished in the planning sheet'], ['d2', 'Seating plan shared with Mrs Okoro for comments'], ['d3', 'Table numbers match the guest count of 250'], ['d4', 'Seating plan sent to the hall manager with Ngozi\u2019s approval']],
};

export const ASK = {
  r4: { card: 'Book a generator for Saturday', opts: [['q1', 'Which hire company has Ngozi used before?'], ['q2', 'What power load does the hall need, and should the generator run on petrol or diesel?'], ['q3', 'Should the generator arrive on Friday or on Saturday morning?'], ['q4', 'What is the budget for the hire?']] },
  r7: { card: 'Reply to Mr Adeyemi', opts: [['q1', 'Did the late setup affect his event or only the build up?'], ['q2', 'Who on the setup team was on site that day?'], ['q3', 'Does Mr Adeyemi want an apology, a refund or a change in how we set up for him?'], ['q4', 'Should the reply come from me or from you?']] },
  r8: { card: 'Finish the seating plan', opts: [['q1', 'What is the latest day the hall manager can accept the seating plan?'], ['q2', 'Should I group guests by family or by table size?'], ['q3', 'Do you want the plan as a drawing or a list?'], ['q4', 'Has Mrs Okoro approved the guest list?']] },
};

export const BUFFER_OPTS = ['0', '1', '2', '3', '4', '5'].map((n) => ({ id: n, t: n === '1' ? '1 day' : `${n} days` }));

export const FEED = [
  [
    { k: 'date', t: 'Monday, Day 1' },
    { k: 'text', from: 'ngozi', time: '7:58 am', t: 'Good morning. I have shared the handover brief and our working agreement. Thank you.' },
    { k: 'voice', from: 'ngozi', time: '8:02 am', dur: '1:12', words: 'Good morning. The Okoro wedding is on Saturday of week 3, 250 guests. Please do these. One, confirm the hall booking and the Friday setup time with the hall manager. Two, chase Tonye\u2019s Kitchen for the final menu and quote. Three, send the deposit invoice to Mrs Okoro. Four, book a generator for Saturday. Five, order the chair covers from our supplier in Aba. Six, send the final guest count to Tonye\u2019s Kitchen by Wednesday of week 2. Seven, reply to Mr Adeyemi about the late setup last month. Eight, finish the seating plan ASAP. Thank you.' },
  ],
  [
    { k: 'date', t: 'Tuesday, Day 2' },
    { k: 'text', from: 'ngozi', time: '9:10 am', t: 'Mrs Wike has asked for a quote for her son\u2019s naming ceremony. She needs it before 4 pm today.' },
    { k: 'date', t: 'Wednesday, Day 3' },
    { k: 'text', from: 'me', time: '8:30 am', ticks: 1, t: 'Good morning. Please confirm 250 chair covers and the delivery date. Thank you.', to: 'Chair cover supplier, Aba' },
    { k: 'text', from: 'ngozi', time: '10:45 am', t: 'Has the supplier in Aba replied to you? He has not picked my calls since Monday.' },
    { k: 'date', t: 'Friday, Day 5' },
    { k: 'text', from: 'ngozi', time: '8:15 am', t: 'Here is the card age table for this week.' },
    { k: 'age' },
  ],
  [
    { k: 'date', t: 'Monday, Day 6' },
    { k: 'email', from: 'caterer', time: '2:20 pm', subj: 'Final menu', body: 'Good afternoon. Sorry, our chef is travelling. The final menu will reach you three days after the date we agreed. Thank you for your patience.' },
    { k: 'date', t: 'Tuesday, Day 7' },
    { k: 'voice', from: 'ngozi', time: '8:40 am', dur: '0:34', words: 'VA, thank you for your message. I have spoken to Tonye. He will send the menu in two parts: the main dishes first, the rest a day later. Please confirm this to me in writing. Thank you.' },
  ],
  [
    { k: 'date', t: 'Friday, Day 10' },
    { k: 'text', from: 'ngozi', time: '8:00 am', t: 'Good morning. The weekly update goes to Mrs Okoro today. Please copy me. Thank you.' },
  ],
];

export const AGE_TABLE = [['c1', 4], ['c2', 4], ['c3', 4], ['c4', 4], ['c5', 4], ['c6', 4], ['c7', 36], ['c8', 4]];
export const STALE_ACTS = [{ id: 'do', t: 'Do it first' }, { id: 'defer', t: 'Reschedule it with a date' }, { id: 'drop', t: 'Remove it from the board' }];

export const RISK_TOPICS = [
  { id: 'chairs', t: 'Chair covers from Aba' },
  { id: 'menu', t: 'Menu and quote from Tonye\u2019s Kitchen' },
  { id: 'own', t: 'My own power or connection' },
];
const L = (arr) => arr.map(([id, t]) => ({ id, t }));
export const RISK_LISTS = {
  chairs: {
    cause: L([['ca1', 'The order has not been confirmed in writing'], ['ca2', 'The supplier in Aba is not answering calls or messages'], ['ca3', 'Some of the 250 chairs may have no covers'], ['ca4', 'Covers cost more in Aba than in Port Harcourt']]),
    event: L([['ev1', 'The covers are not ordered in time to arrive before setup'], ['ev2', 'The supplier raises the price after the order'], ['ev3', 'Mrs Okoro asks for a different cover colour'], ['ev4', 'The supplier stays silent']]),
    effect: L([['ef1', 'Ngozi spends more time on supplier calls'], ['ef2', 'The order is placed late'], ['ef3', 'Some of the 250 chairs have no covers on Saturday'], ['ef4', 'Mrs Okoro loses confidence in the supplier']]),
  },
  menu: {
    cause: L([['ca1', 'Mrs Okoro has not approved the menu'], ['ca2', 'The final menu is delayed'], ['ca3', 'Tonye\u2019s Kitchen has not given a firm menu date'], ['ca4', 'Guest numbers may change']]),
    event: L([['ev1', 'Tonye\u2019s Kitchen has not committed to a date'], ['ev2', 'Mrs Okoro changes the menu after approving it'], ['ev3', 'The quote is higher than the budget'], ['ev4', 'The final menu reaches us after the agreed date']]),
    effect: L([['ef1', 'Menu approval slips past the date promised to Mrs Okoro'], ['ef2', 'The menu is late'], ['ef3', 'The caterer is travelling'], ['ef4', 'Ngozi has to explain the cost to Mrs Okoro']]),
  },
  own: {
    cause: L([['ca1', 'My power or data connection can fail'], ['ca2', 'I miss a message while offline'], ['ca3', 'Ngozi\u2019s requests wait too long'], ['ca4', 'Ngozi sends many instructions by voice note']]),
    event: L([['ev1', 'Ngozi has to chase me'], ['ev2', 'I miss a message or a deadline while offline'], ['ev3', 'My connection is poor'], ['ev4', 'A supplier replies late']]),
    effect: L([['ef1', 'My network is unstable'], ['ef2', 'A message is missed'], ['ef3', 'Ngozi is unhappy with me'], ['ef4', 'A client request waits too long and a date slips']]),
  },
};

export const LEVEL_OPTS = [{ id: 'low', t: 'Low' }, { id: 'medium', t: 'Medium' }, { id: 'high', t: 'High' }];
export const RESP_OPTS = L([['rs1', 'Agree a firm menu date with Tonye\u2019s Kitchen in writing'], ['rs2', 'Send the supplier a reminder at the end of the week'], ['rs3', 'Get a quote from a second chair cover supplier now'], ['rs4', 'Warn Mrs Okoro that some chairs may have no covers'], ['rs5', 'Keep mobile data and a power bank ready, and tell Ngozi my hours'], ['rs6', 'Bring the seating plan forward to use the waiting time']]);

export const TRIG_OPTS = L([['tg1', 'A promised date is missed'], ['tg2', 'Ngozi asks for an update'], ['tg3', 'The supplier or caterer does not reply by the chase date'], ['tg4', 'Power or data is off for more than one hour'], ['tg5', 'The client raises it with us'], ['tg6', 'The task is a week overdue']]);

export const OWNER_OPTS = L([['va', 'Me (VA)'], ['ngozi', 'Ngozi'], ['okoro', 'Mrs Okoro'], ['hall', 'Hall manager']]);

export const RISK_STATUS = L([['open', 'Open'], ['issue', 'Issue'], ['closed', 'Closed']]);

export const TRIGGER_OPTS = L([['rule_on', 'On track'], ['rule_risk', 'At risk'], ['rule_off', 'Off track'], ['rule_doing', 'Blocked']]);

export const FIRST_OPTS = L([['ngozi', 'Ngozi Eze'], ['okoro', 'Mrs Okoro\u2019s family contact'], ['caterer', 'Tonye\u2019s Kitchen'], ['hall', 'The hall manager']]);

export const OPTION_POOL = L([['o1', 'Take the menu in two parts: main dishes first, the rest a day later'], ['o2', 'Hold the menu approval and update Ngozi when the menu arrives'], ['o3', 'Move the menu approval to a later date and tell Mrs Okoro now'], ['o4', 'Ask Mrs Okoro to approve the menu before the quote arrives'], ['o5', 'Ask a second caterer for a backup quote'], ['o6', 'Cancel the order and start again with another caterer']]);

export const CONF_WHAT = L([['wait_full', 'Wait for the full menu'], ['two_parts', 'Take the menu in two parts'], ['change_caterer', 'Change the caterer'], ['move_approval', 'Move the menu approval to Day 15']]);

export const CONF_WHO = L([['okoro', 'Mrs Okoro'], ['ngozi', 'Ngozi'], ['caterer', 'Tonye\u2019s Kitchen'], ['hall', 'The hall manager']]);

export const ESC_BOXES = [{ k: 'issue', label: 'Issue' }, { k: 'effect', label: 'Effect' }, { k: 'tried', label: 'What you tried' }, { k: 'options', label: 'Options with a recommendation' }, { k: 'by', label: 'Decision needed by' }];

export const STATUS_OPTS = L([['on_track', 'On track'], ['at_risk', 'At risk'], ['off_track', 'Off track']]);
export const DONE_COUNT_OPTS = Array.from({ length: 9 }, (_, i) => ({ id: String(i), t: `${i} of 8` }));
export const SECTIONS = {
  decisions: 'Decisions needed',
  status: 'Status',
  progress: 'Progress',
  blockers: 'Blockers and risks',
  next: 'Next steps',
};
export const NEXT_TEXT = 'Final guest count to Tonye\u2019s Kitchen, seating plan to the hall manager, then setup on Friday of week 3.';
export const LABEL_OPTS = L([['fact', 'Fact'], ['estimate', 'Estimate'], ['assumption', 'Assumption']]);
export const STATEMENTS = [
  { k: 'l1', t: 'Mrs Okoro can approve the menu on Wed, Day 13.' },
  { k: 'l2', t: 'Ngozi decided on Tue, Day 7 to take the menu in two parts.' },
  { k: 'l3', t: 'Mrs Okoro will accept the second part arriving a day later.' },
];
export const DRAFT = [
  ['L1', 'Dear Mrs Okoro, this is the weekly update on your reception for Saturday of week 3.'],
  ['L2', 'Part one of the menu is arriving on the agreed date.'],
  ['L3', 'The deposit has been received. The balance of \u20A61,200,000 is due on Friday.'],
  ['L4', 'Please pay the balance to Bright Day Events, account 0123456789 at Sample Bank.'],
  ['L5', 'Ngozi will call you on Monday to confirm the final guest count.'],
  ['L6', 'Kind regards, Bright Day Events.'],
];

export const CHECK_OPTS = L([['facts', 'Facts'], ['action', 'Action'], ['customer', 'Customer'], ['tone', 'Tone'], ['style', 'Style'], ['privacy', 'Privacy or policy']]);

export const DOCS = {
  brief: {
    title: 'Handover brief',
    from: 'From Ngozi Eze, owner',
    intro: [
      'Good day, and thank you for taking over the Okoro wedding with me. The reception is on Saturday of week 3 (event day) at the hall, for 250 guests. Setup is on Friday of week 3.',
      'You work the ten working days before the event. Day 1 is Monday of week 1 and Day 10 is Friday of week 2. These are the dates I know:',
    ],
    table: {
      head: ['What', 'Date', 'Note'],
      rows: [
        ['Hall booking and Friday setup time confirmed', 'Fri, Day 5', ''],
        ['Deposit invoice sent to Mrs Okoro', 'Wed, Day 3', 'Deposit is due on Day 5'],
        ['Chair covers ordered from Aba', 'Fri, Day 5', 'The supplier needs five working days to deliver'],
        ['Final menu and quote from Tonye\u2019s Kitchen', 'Wed, Day 8', ''],
        ['Final guest count to Tonye\u2019s Kitchen', 'Wed, Day 8', ''],
        ['Generator booked', 'Thu, Day 9', 'The hire company needs five working days notice'],
        ['Reply to Mr Adeyemi', 'Fri, Day 10', ''],
        ['Seating plan to the hall manager', 'Tue, Day 12', ''],
        ['Mrs Okoro signs off the menu', 'Tue, Day 12', ''],
      ],
    },
    outro: ['Mr Adeyemi complained about a late setup last month. He has not had a reply and I do not know what he wants. Please ask me if you need anything. Thank you.'],
  },
  agreement: {
    title: 'Working agreement',
    from: 'Bright Day Events and the VA',
    blocks: [
      { h: 'The board', p: ['Four columns: To do, Doing, Blocked, Done. Doing holds at most three cards. Every card has one owner, a due day, a date type, a done test and a priority.'] },
      { h: 'Date type', p: ['Hard: a miss costs money or the event. Soft: a miss is a nuisance and the date can move.'] },
      { h: 'Priority', p: ['Must: the event fails or money is lost if it slips, or other work waits on it. Should: it matters, and a short slip can be survived. Could: it can move without harm.'] },
      { h: 'Buffer', p: ['Keep a buffer of 1 to 3 days before a hard date.'] },
      { h: 'Blocked cards', p: ['A blocked card names who it waits on, the type of block, the day it was blocked, the day it is needed by and the day you will chase. Chase on that day.'] },
    ],
    limits: [['on_track', 'On track', 'No forecast date has slipped.'], ['at_risk', 'At risk', 'A forecast date has slipped one or two days. Report it in the weekly update.'], ['off_track', 'Off track', 'A forecast date has slipped more than two days. Message Ngozi the same day and ask for a decision.']],
    after: [
      { h: 'Messages to Ngozi', p: ['Five parts: the issue, the effect, what you tried, options with a recommendation, and the decision needed by. Keep each part short.'] },
      { h: 'Weekly update', p: ['Sent on Fridays to Mrs Okoro, with a copy to Ngozi. Put the decisions needed first. Give two dates: the agreed date and the forecast date. Label every forecast statement fact, estimate or assumption.'] },
      { h: 'Privacy', p: ['Payment details go out only on the invoice. Passwords and personal details are never sent in chat or in an update.'] },
    ],
  },
  contacts: {
    title: 'Contacts sheet',
    from: 'Who to reach, and in what order',
    head: ['Person', 'Contact for', 'First contact', 'Second contact', 'Backup', 'Time limit'],
    rows: [
      ['Ngozi Eze, owner', 'Dates, cost, suppliers and scope', 'WhatsApp message', 'Phone call', 'Email', '30 minutes'],
      ['Mrs Okoro\u2019s family contact', 'Client choices, only after Ngozi agrees', 'Phone call from Ngozi', 'WhatsApp message', 'Email', '2 hours'],
      ['Hall manager', 'Venue access, setup time and power', 'Phone call', 'WhatsApp message', 'Email to the hall office', '1 hour'],
    ],
  },
};
export const DOC_ORDER = ['brief', 'agreement', 'contacts'];

export const TEXT = {
  address: '14 Aba Road, Port Harcourt',
  states: { saved: 'Saved', saving: 'Saving', waiting: 'Waiting for signal', submitted: 'Submitted' },
  reasons: {
    email_other: 'This email is registered to another person. Use the name and email you first registered.',
    all_used: 'All three shifts are used. Thank you for your work.',
    bad_login: 'Please enter your full name and a working email.',
    server: 'The workroom had a problem. Please try again.',
    gone: 'We could not find your record. Please try again.',
  },
  offline: 'Reconnecting to the workroom. Your work is kept on this device.',
  taken: 'This shift is open on another device. Log in again to continue here.',
  stale: 'Another device saved this shift after your last save here. The changes made here were not kept.',
  submittedAlready: 'This shift is already submitted.',
  resetUsed: 'Reset used',
};
