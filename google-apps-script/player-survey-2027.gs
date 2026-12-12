/**
 * Backend for the 2027 player + team official survey at /survey-2027.
 * Deploy this bound to a Google Sheet the club owns — see README.md "2027 player survey" for setup steps.
 *
 * doPost — called by the survey page. Appends one row per person (a parent adding two kids sends two posts,
 *          sharing the same group_id so they can be matched up in the Sheet).
 *
 * There is no doGet on purpose: the committee reads answers straight from the Sheet, so nothing on the public
 * internet can read them back.
 */

var SHEET_NAME = 'Responses';

var COLUMNS = [
	'timestamp',
	'group_id',
	'submitted_by_first_name',
	'submitted_by_last_name',
	'submitted_by_email',
	'for_self',
	'first_name',
	'last_name',
	'role',
	// Players
	'player_status',
	'chose_cobras_because',
	'age_group',
	'player_age',
	'player_gender',
	'competition',
	'day_preference_1',
	'day_preference_2',
	'day_preference_3',
	'day_preference_4',
	'jersey_size',
	'grouping_request',
	// Team officials
	'official_team',
	'official_role',
	'has_child_in_team',
	'child_name'
];

var MAX_LENGTH = 500;

function getSheet_() {
	var ss = SpreadsheetApp.getActiveSpreadsheet();
	var sheet = ss.getSheetByName(SHEET_NAME);
	if (!sheet) {
		sheet = ss.insertSheet(SHEET_NAME);
	}
	if (sheet.getLastRow() === 0) {
		sheet.appendRow(COLUMNS);
		sheet.setFrozenRows(1);
	}
	return sheet;
}

function jsonResponse_(obj) {
	return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Stops a value being read as a spreadsheet formula (e.g. a name starting with "=").
function clean_(value) {
	var text = String(value === undefined || value === null ? '' : value).slice(0, MAX_LENGTH);
	return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function doPost(e) {
	try {
		var data = JSON.parse(e.postData.contents);

		// Honeypot: if the hidden field was filled in, it's almost certainly a bot. Pretend success.
		if (data.website) {
			return jsonResponse_({ ok: true });
		}

		if (!data.submitted_by_email || !data.first_name || !data.role) {
			return jsonResponse_({ ok: false, error: 'missing fields' });
		}

		var row = COLUMNS.map(function (key) {
			if (key === 'timestamp') return new Date();
			return clean_(data[key]);
		});

		var lock = LockService.getScriptLock();
		lock.waitLock(10000);
		try {
			getSheet_().appendRow(row);
		} finally {
			lock.releaseLock();
		}

		return jsonResponse_({ ok: true });
	} catch (err) {
		return jsonResponse_({ ok: false, error: String(err) });
	}
}
