export const SITE = {
	name: 'Metford Cobras FC',
	description:
		'Community football club in Metford — a family-friendly place to play, volunteer, and support local sport.',
	mailchimpSubscribeUrl: 'https://mailchi.mp/795cf90e5c99/metford-cobras-fc-expression-of-interest',
	facebookUrl: 'https://www.facebook.com/metfordcobrasfc/',
	contact: {
		email: 'metfordcobrasfootballclub@gmail.com',
		phone: '0431 586 446'
	},
	location: {
		groundName: 'Metford Recreation Reserve No. 1',
		addressLine: 'Schanck Drive, Metford, New South Wales',
		trainingInfo: 'Training nights and details vary by team — contact us to confirm.'
	}
} as const;

// Summer Comp 2026 — registrations are through PlayFootball (one product per division, separate products for
// players who were / weren't registered in Winter 2026). Each `url` is that division's PlayFootball product page;
// a division with an empty url shows "Link coming shortly" instead of a button.
export const SUMMER_COMP = {
	name: 'Metford Cobras Summer Comp 2026',
	// false = registrations closed: the Summer page hides the PlayFootball links. Closed 17 Nov 2026.
	registrationsOpen: false,
	weeks: 10,
	adultsStart: 'Mondays from 12 October',
	juniorsStart: 'Tuesdays from 13 October',
	divisions: [
		{ id: '5-7', label: '5–7 years', fee: 80 },
		{ id: '8-11', label: '8–11 years', fee: 90 },
		{ id: '12-18', label: '12–18 years', fee: 120 },
		{ id: 'seniors', label: 'Seniors 19+', fee: 130 }
	],
	registration: {
		// Played in Winter 2026
		registered: {
			'5-7': { url: 'https://registration.playfootball.com.au/participant/product-details/66200101' },
			'8-11': { url: 'https://registration.playfootball.com.au/participant/product-details/66200103' },
			'12-18': { url: 'https://registration.playfootball.com.au/participant/product-details/66200104' },
			seniors: { url: 'https://registration.playfootball.com.au/participant/product-details/66200047' }
		},
		// Did not play in Winter 2026
		unregistered: {
			'5-7': { url: 'https://registration.playfootball.com.au/participant/product-details/66200100' },
			'8-11': { url: 'https://registration.playfootball.com.au/participant/product-details/66200102' },
			'12-18': { url: 'https://registration.playfootball.com.au/participant/product-details/66200105' },
			seniors: { url: 'https://registration.playfootball.com.au/participant/product-details/66200046' }
		}
	}
} as const;

// Summer Soccer schedule tracker — /summer-soccer/schedule (setup: README "Summer Soccer schedule tracker").
// Fixtures are read at runtime from a Google Sheet the club maintains, so fixture changes never need a rebuild.
export const SUMMER_SCHEDULE = {
	seasonName: 'Summer Soccer 2026',
	// Google Sheet → File → Share → Publish to web → pick the fixtures tab → "Comma-separated values (.csv)" → Publish.
	// Paste that link here. While this is empty the page shows the preview fixtures below, with a banner.
	sheetCsvUrl: '',
	// Preview fixtures (the draft draw from generate_draw.py) + the banner shown above them
	sampleCsvPath: '/summer-soccer/draft-fixtures.csv',
	// Banner shown above the fixtures while they come from sampleCsvPath. Empty = no banner (club, 7 Oct 2026).
	sampleNotice: '',
	// Team links that changed when a team was renamed or merged: old ?teams= id -> current id.
	// Keeps links already shared with families working.
	teamIdAliases: {
		// Grass Goblins (U12–13s) and Rutherford Greens merged, 7 Oct 2026; named Grass Goblins (U12–15s), 8 Oct 2026
		'u12-13s-grass-goblins': 'u12-15s-grass-goblins',
		'u12-15s-rutherford-greens': 'u12-15s-grass-goblins',
		'u12-15s-grass-goblins-rutherford-greens': 'u12-15s-grass-goblins',
		// Cobras Blue renamed Sssstrikers, 8 Oct 2026
		'u6-7s-cobras-blue': 'u6-7s-sssstrikers',
		// Moved up from Round 5 after Phoenix Flyers withdrew, 6 Nov 2026 (their earlier games stay on the same team)
		'u8-11s-metford-u10s': 'u12-13s-metford-u10s',
		'u12-13s-chaos-fc': 'u12-15s-chaos-fc'
	},
	// Shown under "Your next game" when it's the last game of the night on its field. {field} = e.g. "Field 2".
	packDown: {
		heading: 'Last game on {field} — please help pack down',
		intro: "Your team is the last game of the night on {field}. After your game, could you please:",
		steps: [
			'Carry the goals back to the storage shed (leave them assembled).',
			'Bring the {field} sign, the match ball and the benches back to the shed too.'
		],
		// Added when the game has bibs (a colour-clash note on the fixture)
		bibsStep: 'Return the bibs to the shed as well.',
		thanks: 'Thanks for helping us pack down!'
	},
	// Team photos with Santa, Round 10 (club, 11 Dec 2026). On those nights each team's games list shows a Santa entry
	// after the game for wave 1 teams and before it for wave 2 teams (by kick-off vs Santa's start), and the map shows
	// a 🎅 at SANTA_SPOT (fields.ts). Entries disappear once Santa leaves. Empty `nights` turns it all off.
	santa: {
		title: 'Team photo with Santa',
		// The 🎅 shows on every team's map from this date (Sydney) until Santa leaves on the last night (club, 11 Dec 2026)
		mapFrom: '2026-12-11',
		// Times are 24-hour, Sydney time
		nights: [
			{ date: '2026-12-14', start: '18:50', end: '19:50' },
			{ date: '2026-12-15', start: '17:45', end: '18:45' }
		],
		where: 'Next to the canteen',
		details: [
			'$10 per team photo, paid at the canteen.',
			'Photos are taken digitally and emailed to you.',
			'Bring the family, the kids and your biggest smiles!'
		],
		// One short line for the Santa card on the admin portal's social images (Round 10 nights)
		imageLine: 'Next to the canteen · $10 per team, paid at the canteen · Photos emailed to you'
	},
	// Shown at the bottom of the schedule page
	terms: {
		heading: 'Schedule subject to change',
		text: [
			'Fixtures, kick-off times and fields may change, sometimes at short notice — for example because of the weather, ground closures or team changes. This page always shows the latest schedule.',
			'If a change affects your game, we will make every effort to let your team contact know as soon as possible.'
		]
	},
	timeZone: 'Australia/Sydney',
	// How often an open page re-checks the sheet for changes
	refreshMinutes: 5,
	// A time typed without am/pm (e.g. "6:30") is read as pm — every Summer Soccer game is in the evening.
	// A warning is still logged in the browser console so the sheet can be fixed.
	bareTimesArePm: true,
	venue: {
		// Used in calendar events. Replace if Summer Soccer moves grounds.
		name: SITE.location.groundName,
		address: SITE.location.addressLine
	},
	support: {
		// "Something doesn't look right?" contacts. Swap in dedicated Summer Soccer contacts when supplied.
		email: SITE.contact.email,
		facebookUrl: SITE.facebookUrl
	},
	acknowledgement: {
		text: 'Supported by Northern NSW Football',
		// Optional link/logo for the footer acknowledgement (kept deliberately small). Leave empty for text only.
		url: '',
		logoPath: ''
	}
} as const;

// The current committee — /committee. Update after each AGM. People show in the order listed here.
// Photos live in public/assets/committee: square, face in the middle (the page crops them to a circle).
export const COMMITTEE = {
	// The photo at the top of the page
	groupPhoto: {
		src: '/assets/committee/committee-christmas-2026.jpg',
		// Describes the photo for people who can't see it
		alt: 'Seven Metford Cobras FC committee members in blue club polos with Santa, in front of a goal decorated with tinsel',
		// Shown under the photo
		caption: 'Our committee at Christmas 2026, with a visit from Santa.'
	},
	executive: [
		{ role: 'President & Treasurer', name: 'Mitchell Barwick', photo: '/assets/committee/mitch.png' },
		{ role: 'Secretary & Registrar', name: 'Jasmine Callan', photo: '/assets/committee/jaz.png' },
		{ role: 'Vice President & Grounds Officer', name: 'Brock Manevski', photo: '/assets/committee/brock-2026.jpg' }
	],
	general: [
		{ role: 'Canteen Officer', name: 'Candice Barwick', photo: '/assets/committee/candice-2026.jpg' },
		{ role: 'Gear Steward', name: 'Chad Parsons', photo: '/assets/committee/chad-2026.jpg' },
		{ role: 'General Committee', name: 'Toni Barwick', photo: '/assets/committee/toni-2026.jpg' },
		{ role: 'General Committee', name: 'Sam Johns', photo: '/assets/committee/sam-2026.jpg' }
	]
} as const;

// Annual General Meeting — /agm (README "AGM nominations and RSVPs").
// Nominations and RSVPs are emailed to the club through Formspree.
// Fill in the empty fields when they're confirmed; until then the page shows "TBA".
export const AGM = {
	// Committee review: while true the page shows a draft banner, is hidden from search engines and isn't linked
	draft: false,
	// After the meeting: the page stays up as a record, but its form and nomination links close, it drops out of the
	// menu, the homepage and search engines, and it says the meeting has been held
	archived: true,
	year: 2026,
	// e.g. 'Wednesday 9 December 2026'
	dateLabel: 'Thursday 3 December 2026',
	monthLabel: 'December 2026',
	// e.g. '6:30pm'
	timeLabel: '6:30pm',
	venueName: 'Easts Bowling Club',
	venueAddress: '',
	// Last day to nominate, e.g. 'Wednesday 2 December 2026'. Empty = "before the meeting".
	nominationsClose: 'Thursday 26 November 2026',
	// The club's existing Formspree form (shared with the sponsorship enquiry forms). Each AGM email has its own
	// subject, e.g. "AGM 2026 nomination: <name> for <roles>". Swap in a dedicated form's URL to separate them.
	formspreeUrl: 'https://formspree.io/f/mnjynorn',
	agenda: [
		{ title: "President's report", detail: 'A look back at the year and the plans for next season.' },
		{ title: "Secretary and Registrar's report", detail: 'Club administration and correspondence, plus membership and player registrations for the year.' },
		{ title: 'Financial report', detail: "The year's income, spending and the club's financial position." },
		{ title: 'Voting', detail: 'All committee positions are declared vacant and the new committee is elected from the written nominations received.' },
		{ title: 'Open floor', detail: 'Questions and comments from members.' }
	],
	// Each role's card shows `summary` + `duties`. Add `description: { objectives, responsibilities }` to give it a
	// full position description page at /agm/roles/<id> (linked from the card).
	roleGroups: [
		{
			id: 'executive',
			label: 'Executive',
			intro: 'Leads the club and is responsible for its governance, direction and official business.',
			roles: [
				{
					id: 'president',
					title: 'President',
					summary: 'Provides overall leadership and direction for the club.',
					duties: [
						'Chairs committee meetings and the AGM',
						'Sets club priorities with the committee and keeps them on track',
						'Represents the club with the football association, council and sponsors',
						'Supports committee members and volunteers in their roles'
					]
				},
				{
					id: 'vice-president',
					title: 'Vice President',
					summary: 'Supports the President and helps oversee club operations, projects and volunteers.',
					duties: [
						'Chairs meetings and acts for the President when they are unavailable',
						'Leads club projects and events as agreed by the committee',
						'Supports volunteers and committee members',
						'Helps with game day coordination'
					]
				},
				{
					id: 'secretary',
					title: 'Secretary',
					summary: "Handles the club's administration, communications and official correspondence.",
					duties: [
						'Prepares meeting agendas, notices and minutes',
						'Manages club correspondence and the club inbox',
						'Keeps club records and the members register up to date',
						'Coordinates club communications and announcements'
					]
				},
				{
					id: 'treasurer',
					title: 'Treasurer',
					summary: "Manages the club's finances, payments and budgeting.",
					duties: [
						'Keeps the club accounts and bank records up to date',
						'Pays invoices and tracks registration and canteen income',
						'Prepares the budget and regular financial reports for the committee',
						'Presents the financial report at the AGM'
					]
				}
			]
		},
		{
			id: 'office-holders',
			label: 'Office holders',
			intro: 'Look after a specific area of the club and report on it at committee meetings.',
			roles: [
				{
					id: 'canteen-officer',
					title: 'Canteen Officer',
					summary: 'Runs the canteen so game days and events are fed and funded.',
					duties: [
						'Manages canteen stock, ordering and pricing',
						'Rosters canteen volunteers for game days and events',
						'Keeps food handling and hygiene up to standard',
						'Handles canteen takings and reports them to the committee'
					]
				},
				{
					id: 'gear-steward',
					title: 'Gear Steward',
					summary: 'Keeps track of club equipment and makes sure teams have what they need.',
					duties: [
						'Manages jerseys, balls, bibs, cones and first aid kits',
						'Hands out and collects team kits each season',
						'Tracks stock, damage and replacements',
						'Keeps the equipment stores organised'
					]
				},
				{
					id: 'grounds-officer',
					title: 'Grounds Officer',
					summary: 'Keeps our grounds match-ready, safe and organised.',
					duties: [
						'Coordinates field set up and pack down',
						'Organises line marking, goals and nets',
						'Looks after storage sheds, keys and ground access',
						'Reports maintenance and safety issues to council'
					]
				},
				{
					id: 'registrar',
					title: 'Registrar',
					summary: 'Looks after player registrations from sign-up to team allocation.',
					duties: [
						'Manages registrations and payments in PlayFootball',
						'Allocates players to teams with the coaches',
						'Handles transfers, clearances and registration questions',
						'Keeps registration numbers and records up to date'
					]
				},
				{
					id: 'coach-ref-coordinator',
					title: 'Coach and Ref Co-Ordinator',
					summary: 'Supports the people who support our players: coaches, managers, referees and game leaders.',
					duties: [
						'Recruits and supports coaches and team managers',
						'Makes sure team officials have their accreditations and Working with Children Checks',
						'Coordinates club referees and game leaders each week',
						'Is the link between team officials and the committee'
					]
				}
			]
		},
		{
			id: 'general',
			label: 'General Committee',
			intro: 'No set portfolio. A great way to get involved and see how the club runs.',
			roles: [
				{
					id: 'general-committee',
					title: 'General Committee member',
					summary: 'Provides support to ensure the efficient operation of the club.',
					duties: [
						'Attends committee meetings and votes on club decisions',
						'Takes on projects such as fundraising, sponsorship or events',
						'Helps out on game days and at club events',
						'Brings ideas and feedback from players and families'
					],
					// Club-approved position description, shown at /agm/roles/general-committee
					description: {
						objectives: ['Provide support to ensure the efficient operation of the club.'],
						responsibilities: [
							'Attend meetings and take part in discussions and decisions that help run the club.',
							'Help on game days — for example, setting up nets, helping in the canteen or BBQ, or assisting with setup and pack-up.',
							'Support fundraising and sponsorship by helping with events, grant applications, or finding local business partners.',
							"Take part in planning for the club's future — helping shape goals and how the club can grow or improve.",
							'Promote a positive club culture that values fair play, teamwork, respect and inclusivity.',
							'Help with volunteers — encouraging people to get involved, supporting them in their roles, and thanking them for their efforts.',
							'Join small working groups when needed (e.g. helping with social events, uniforms, or equipment).',
							'Listen to members (players, parents, coaches) and share their feedback or concerns with the committee.',
							'Represent the club when talking with the local council, football association, sponsors, or community groups.',
							'Look after club property and records — helping keep things organised and making sure information is passed on to new committee members.',
							'Communicate with members through newsletters, social media or notices, so everyone stays informed.',
							'Help with special projects like tournaments, facility improvements, or other club initiatives.',
							'Support future leaders by encouraging others to get involved and sharing your experience with them.'
						]
					}
				}
			]
		}
	]
} as const;

// 2027 player + team official survey — /survey-2027 (setup: README "2027 player survey").
// An expression of interest + preferences form (not a registration). Answers go to a Google Sheet the club owns,
// via google-apps-script/player-survey-2027.gs — one row per person.
export const PLAYER_SURVEY_2027 = {
	year: 2027,
	// false = not linked from the homepage and hidden from search engines. Flip to true to launch.
	live: true,
	// The Apps Script web app's /exec URL. While this is empty the page runs in preview mode: a banner says
	// answers aren't saved, and Submit just shows the thank-you screen.
	apiUrl: 'https://script.google.com/macros/s/AKfycbwKqO_tR7wXT0Ri_IJ5iIACzcQBq3GnChVcmZWRGTpZ-2D_MAsw4rt4NuqfsKIf_5EZxg/exec',
	seasonStartLabel: 'April 2027',
	// Thank-you screen. The survey stays open before and after registrations open, so don't mention dates here.
	thanks: [
		"We hope you're looking forward to playing with us this season.",
		"We'll be in touch about next steps for your team."
	],
	// Shown wherever we ask for someone else's name (a player signed up by someone else, an official's child)
	nameMatchNote: "We use this name to match them to their official registration, so please use the name they register under.",
	// Age groups a player can pick. `ages` are the ages offered on the junior age question (null = seniors).
	ageGroups: [
		{ id: 'minis', label: 'Minis', range: '5 to 7', ages: [5, 6, 7] },
		{ id: 'juniors', label: 'Juniors', range: '8 to 11', ages: [8, 9, 10, 11] },
		{ id: 'youth', label: 'Youth', range: '12 to 18', ages: [12, 13, 14, 15, 16, 17, 18] },
		{ id: 'all-age', label: 'All age', range: '15+', ages: null },
		{ id: 'over-35s', label: 'Over 35s', range: '35 and over', ages: null }
	],
	// Junior info screen (Minis, Juniors, Youth)
	// "New to the Cobras?" sheet on the first screen. Each answer is a list of short paragraphs.
	faq: [
		{
			q: 'When is the season?',
			a: [
				'The winter season generally runs from April to September. Juniors play on Saturdays, and senior game days depend on the competition, which is why we ask about days in this survey.',
				"Hunter Valley Football hasn't published the 2027 dates yet. We'll share them as soon as they're confirmed."
			]
		},
		{
			q: 'When is training?',
			a: [
				'We set training times in February and March, after talking with players and parents. Most teams train once a week, usually on a Wednesday or Thursday.'
			]
		},
		{
			q: 'Do I need any experience?',
			a: [
				'No. Even our senior teams welcome people trying football for the first time. We play in community competitions where the focus is on fun and sportsmanship.'
			]
		},
		{
			q: 'Are there girls-only teams?',
			a: [
				'It depends on how many girls sign up in each age group and what parents ask for.',
				"For girls under 12, we recommend mixed teams. Playing against boys at that stage of their development builds confidence and ability. It's good for the boys too: it shows them girls are just as capable, and helps them grow up respecting girls and seeing them as equals in the sport."
			]
		},
		{
			q: 'What do I need to bring?',
			a: [
				"Jerseys are provided. You'll need boots, socks and shorts, plus shin pads for players over 7.",
				'Registration includes shin pads and a ball for players 7 and under.'
			]
		},
		{
			q: 'Which age group will I be in?',
			a: [
				'Minis are 5 to 7, Juniors 8 to 11 and Youth 12 to 18. For adults there are All age teams (15 and over) and Over 35s, for both men and women. Our senior teams are social, low-grade teams.'
			]
		},
		{
			q: 'How do I register?',
			a: [
				"This survey isn't your registration. It helps us plan teams.",
				"You sign up on PlayFootball. New players choose \u201cNew to Football?\u201d, enter their age group and postcode, then pick Metford Cobras. Have an emergency contact and a photo of the player ready. It should be an ordinary photo, not an ID document.",
				// A paragraph with a link in it
				{ before: 'The {year} fees are on our ', link: { label: 'registration page', href: '/register' }, after: '.' }
			]
		},
		{
			q: 'Where is the club?',
			a: [
				'Our home ground is {ground} on Schanck Drive, Metford, right next to Metford train station.',
				'All our teams are travelling teams. They play about half the season at home and half away: juniors travel around the Hunter, and seniors around the Hunter and Lake Macquarie.'
			]
		}
	],
	juniorInfo: [
		'Games are on Saturdays.',
		'The season generally runs April to September.',
		"We'll confirm exact dates in the first few months of 2027.",
		"No need to pick a jersey size now. You'll try sizes on when you register."
	],
	// Seniors (All age, Over 35s): competitions and the days each one can rank
	competitions: [
		{ id: 'open', label: 'Open competition', days: ['Friday night', 'Saturday'] },
		{ id: 'womens', label: "Women's competition", days: ['Friday night', 'Saturday', 'Sunday', 'Monday night'] }
	],
	jerseySizes: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'],
	// Teams a team official can pick. `junior` teams ask whether they have a child playing in the team.
	officialTeams: [
		{ id: 'minis', label: 'Minis', range: '5 to 7', junior: true },
		{ id: 'juniors', label: 'Juniors', range: '8 to 11', junior: true },
		{ id: 'youth', label: 'Youth', range: '12 to 18', junior: true },
		{ id: 'all-age-men', label: 'All age men', range: '15+', junior: false },
		{ id: 'all-age-women', label: 'All age women', range: '15+', junior: false },
		{ id: 'over-35s-men', label: 'Over 35s men', range: '35 and over', junior: false },
		{ id: 'over-35s-women', label: 'Over 35s women', range: '35 and over', junior: false }
	]
} as const;

// 2027 winter registrations — /register (a briefing page families see before they go to PlayFootball).
// PlayFootball's first page shows a price that's too high for junior products, because it only adds the affiliation fees and
// the Cobras club discount once every detail is entered. This page shows the correct price and says so.
export const REGISTRATION_2027 = {
	year: 2027,
	// false = draft: a banner says so, the page is hidden from search engines and isn't linked from the menu or
	// homepage (it still works for anyone with the link). Flip to true to launch.
	live: true,
	// Last day to register, e.g. '2027-02-27' (Sydney time). The day after it, the home page and /register say registrations
	// are over. Empty = no closing date yet, so they never close and no date is shown.
	closes: '',
	// The day registrations open (from midnight, Sydney time). Both pages change their wording by themselves that day, and
	// the "1 January" they show before it is worked out from this.
	opens: '2027-01-01',
	// Early bird prices apply up to and including this day (Sydney time). After it, the page shows full prices only:
	// it switches by itself in the visitor's browser, so no rebuild is needed on the day.
	earlyBird: { lastDay: '2027-02-12', label: '12 February' },
	// NSW Government Active Kids voucher amount. Eligible players get it off whichever price applies, early bird or full.
	activeKidsVoucher: 50,
	// format = the pictures on each card (FormatPictographs.astro). Sizes in metres (length × width, width × height).
	// Sources: MiniRoos ages, joint zone Regulation F (2024); Under 12 and up, HVF/Macquarie Competition Regulations 2026,
	// section 18. All Age A Grade plays 2 × 45. Full-size field is our approximate winter pitch.
	// prices = correct prices families pay at checkout (club, corrected 22 Dec 2026).
	// activeKids = can use an Active Kids voucher. The prices with a voucher are worked out from activeKidsVoucher.
	players: [
		{
			id: 'minis',
			label: 'Minis',
			ages: '5 to 7',
			blurb: 'Small-sided games focused on fun and first skills.',
			format: {
				from: { players: 4, halfMinutes: 20, field: [30, 20], goal: [2, 1] },
				labels: {
					players: { value: '4', note: 'No goalkeeper' },
					duration: { value: '40 min', note: '2 × 20 min halves' },
					field: { value: '30 × 20 m', note: 'Up to 8 fit on a full field' },
					goal: { value: '2 × 1 m', note: 'Mini goals' }
				}
			},
			prices: { earlyBird: 125, full: 145 },
			activeKids: true,
			// PlayFootball shows a higher price than ours for this product until checkout (always higher: club, 22 Dec 2026)
			playFootballPriceDiffers: true,
			url: 'https://registration.playfootball.com.au/participant/product-details/66212846'
		},
		{
			id: 'juniors',
			label: 'Juniors',
			ages: '8 to 11',
			blurb: 'More structure, still fun-first.',
			format: {
				from: { players: 7, halfMinutes: 20, field: [45, 35], goal: [3, 2] },
				to: { players: 9, halfMinutes: 20, field: [65, 45], goal: [5, 2] },
				key: 'Dark: ages 8 to 9. Light: ages 10 to 11.',
				labels: {
					players: { value: '7, then 9', note: 'Including a goalkeeper' },
					duration: { value: '40 min', note: '2 × 20 min halves' },
					field: { value: '45 × 35 m', note: 'Then 65 × 45 m' },
					goal: { value: '3 × 2 m', note: 'Then 5 × 2 m' }
				}
			},
			prices: { earlyBird: 195, full: 215 },
			activeKids: true,
			playFootballPriceDiffers: true,
			url: 'https://registration.playfootball.com.au/participant/product-details/66212848'
		},
		{
			id: 'youth',
			label: 'Youth',
			ages: '12 to 18',
			blurb: 'A pathway for older players, for every ability.',
			format: {
				from: { players: 11, halfMinutes: 25, field: [100, 64], goal: [7.32, 2.44] },
				to: { players: 11, halfMinutes: 40, field: [100, 64], goal: [7.32, 2.44] },
				key: 'Dark: Under 12. Light: up to Under 18.',
				labels: {
					players: { value: '11', note: 'Including a goalkeeper' },
					duration: { value: '50 to 80 min', note: 'Longer as they get older' },
					field: { value: 'Full size', note: 'About 100 × 64 m' },
					goal: { value: 'Full size', note: '7.3 × 2.4 m' }
				}
			},
			prices: { earlyBird: 245, full: 265 },
			activeKids: true,
			playFootballPriceDiffers: true,
			url: 'https://registration.playfootball.com.au/participant/product-details/66212849'
		},
		{
			id: 'seniors',
			label: 'Seniors',
			ages: 'All age',
			blurb: "Social men's and women's teams. O35s men and women welcome.",
			format: {
				from: { players: 11, halfMinutes: 40, field: [100, 64], goal: [7.32, 2.44] },
				labels: {
					players: { value: '11', note: 'Including a goalkeeper' },
					duration: { value: '80 min', note: '2 × 40 min halves' },
					field: { value: 'Full size', note: 'About 100 × 64 m' },
					goal: { value: 'Full size', note: '7.3 × 2.4 m' }
				}
			},
			prices: { earlyBird: 365, full: 385 },
			activeKids: false,
			playFootballPriceDiffers: false,
			url: 'https://registration.playfootball.com.au/participant/product-details/66212808'
		}
	],
	officials: [
		{ id: 'coach', label: 'Coach', url: 'https://registration.playfootball.com.au/participant/product-details/66212814' },
		{ id: 'team-manager', label: 'Team Manager', url: 'https://registration.playfootball.com.au/participant/product-details/66212812' },
		{ id: 'committee', label: 'Committee Member', url: 'https://registration.playfootball.com.au/participant/product-details/66212813' }
	],
	// Season facts. Keep in step with the 2027 survey FAQ (PLAYER_SURVEY_2027.faq) until HVF publishes dates.
	season: [
		{ label: 'Season', value: 'Generally April to September' },
		{ label: 'Junior games', value: 'Saturdays' },
		{ label: 'Senior games', value: 'Depends on the competition (Friday night to Monday night)' },
		{ label: 'Training', value: 'Usually once a week, on a Wednesday or Thursday. Times are set in February and March.' }
	],
	seasonNote: "Hunter Valley Football hasn't published the 2027 dates yet. We'll share them as soon as they're confirmed.",
	included: [
		'Approx. 14 games of football',
		'Weekly training with a club coach',
		'Match fees / Referee fees',
		'Insurance',
		'A club jersey to wear for the season',
		'Shin pads and a ball for players 7 and under (compulsory for games and training)',
		'End of year presentation day and awards',
		'Affiliation fees for Football Australia, Northern NSW Football and Hunter Valley Football'
	],
	additional: [
		'Football boots',
		'Shin pads for players over 7 (compulsory for games and training)',
		'Playing socks and shorts (available for purchase from Metford Cobras FC)',
		'A range of club merch you may wish to purchase, such as club polos, hoodies and all weather jackets'
	]
} as const;

// In sentences, Facebook views are written in words. Keep in step with the 500k tile in SPONSORSHIP.figures.
const FACEBOOK_VIEWS = 'about half a million Facebook views a year';

// Sponsorship: /sponsorship and the pages under it, including the ready-made messages members send to businesses.
// Prices are whole dollars. Price ranges and "from" prices are worked out in src/utils/sponsorship.ts.
export const SPONSORSHIP = {
	// The playing season the ready-made messages ask businesses to sponsor
	season: 2027,
	// The season a sponsor's payment covers
	term: '2026/27',
	// true = the club is still looking for its one club sponsor. Set to false once the spot is taken: that removes the home
	// page band, the offer on /sponsorship, the pitch on /sponsorship/club, the how-to-ask line and template, and the footer link.
	clubSponsor: { seeking: true },
	// Club figures from the 2026 reports, shown as tiles in this order
	figures: {
		facebookViews: { value: '500k', label: 'Facebook views a year' }, // rounded
		winterMembers: { value: '130', label: 'Winter members' }, // rounded
		summerPlayers: { value: '312', label: 'Summer 6s players' },
		finalsHosted: { value: '14', label: 'Finals matches hosted in 2026' }
	},
	facebookViewsInWords: FACEBOOK_VIEWS,
	// Shown under the tiles
	followers: 'Four in five of our Facebook followers are aged 25 to 54, and 60% are women.',
	// What a member gets for bringing in a sponsor
	referralOffer:
		'Refer a business that becomes a sponsor and you get one free registration, of any type, in the year the sponsorship takes effect.',
	// The team tier has no price of its own: each team's is in teamGroups below.
	// paymentUrl = the Square page a business goes to after sending its details. Its amount is set in Square, so change both.
	tiers: {
		club: {
			name: 'Club',
			price: 5000,
			benefits: [
				'All Digital and Field Sponsorship benefits',
				'Your logo on the back of all team jerseys for both junior and senior teams',
				'Prime placement across all social media posts, email newsletters, and signage throughout the season',
				'A thank you video posted on our socials',
				'A senior team jersey with your logo on the back',
				'A thank you letter to display at your business'
			]
		},
		team: {
			name: 'Team',
			benefits: [
				'All Digital and Field Sponsorship benefits',
				'Your logo on the chest of your nominated team’s jersey',
				'A framed team photo and thank you letter to display at your business'
			]
		},
		field: {
			name: 'Field',
			price: 600,
			benefits: [
				'All Digital Sponsorship benefits',
				'Your banner or A-Frame displayed at all home games, finals, gala days, and summer 6’s events',
				'Banner or A-Frame to be provided by your business'
			],
			paymentUrl: 'https://square.link/u/vRimv3Dv'
		},
		digital: {
			name: 'Digital',
			price: 300,
			benefits: [
				'Your logo on our social media posts and email newsletters',
				'3 sponsor showcase posts on our Facebook page',
				`We get ${FACEBOOK_VIEWS}`
			],
			paymentUrl: 'https://square.link/u/RBK0ikK1'
		}
	},
	// Teams a business can sponsor. sponsor = who has secured the team for `term`; empty = still available.
	// id is used in links to the enquiry form (?team=u10), so don't change it.
	teamGroups: [
		{
			id: 'competition',
			label: 'Competition Age',
			teams: [
				{ id: 'aam', name: 'All Age Men', price: 1000, sponsor: 'KFC Thornton' },
				{ id: 'aaw', name: 'All Age Women', price: 1000, sponsor: 'Easts' },
				{ id: 'u12', name: 'Under 12/13s', price: 1000, sponsor: '' }
			]
		},
		{
			id: 'youth',
			label: 'Youth',
			teams: [{ id: 'u10', name: 'Under 10/11s', price: 800, sponsor: '' }]
		},
		{
			id: 'miniroos',
			label: 'Miniroos',
			teams: [
				{ id: 'u6', name: 'Under 6’s', price: 500, sponsor: 'Swirl n Dip' },
				{ id: 'u7', name: 'Under 7’s', price: 500, sponsor: 'Swirl n Dip' },
				{ id: 'u8', name: 'Under 8’s', price: 500, sponsor: 'Swirl n Dip' },
				{ id: 'u9', name: 'Under 9’s', price: 500, sponsor: 'Swirl n Dip' }
			]
		}
	]
} as const;
