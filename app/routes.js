// External dependencies
const express = require("express");
const { randomInt } = require("node:crypto");

const router = express.Router();

// Session defaults are evaluated once at server start, so anchor relative dates/times to the user's session start
router.use((req, res, next) => {
  const data = req.session.data;
  if (data.seededAt) return next();
  data.seededAt = Date.now();

  const fmt = (offsetMs) => {
    const d = new Date(data.seededAt + offsetMs);
    return {
      date: d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/London" }),
      time: d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" }),
    };
  };
  const DAY = 24 * 60 * 60 * 1000;
  const MIN = 60 * 1000;

  [...(data.transfers || []), ...(data.removals || [])].forEach((r) => {
    if (typeof r.daysAgo === "number") {
      r.date = fmt(-r.daysAgo * DAY).date;
    }
  });

  (data.processingSubmissions || []).forEach((p) => {
    const start = fmt(-5 * MIN);
    const end = fmt(10 * MIN);
    p.date = start.date;
    p.time = start.time;
    p.startedAt = `${start.date} at ${start.time}`;
    p.projectedEndAt = `${end.date} at ${end.time}`;
  });

  next();
});

router.post(
  "/v1/contact-answer",
  function (req, res) {
    var Upload = req.session.data["contact"];
    if (Upload == "primary care") {
      res.redirect("/v1/primary-prescription-summary");
    }

    if (Upload == "phone") {
      res.redirect("/v1/secondary-prescription-summary");
    }
    if (Upload == "text") {
      res.redirect("/v1/testpack-prescription-summary");
    }
  },

  router.post("/v2/contact-answer", function (req, res) {
    var Uploads = req.session.data["contact"];
    if (Uploads == "primary-care") {
      res.redirect("/v2/prescription-summary");
    }

    if (Uploads == "secondary-care") {
      res.redirect("/v2/prescription-summary");
    }
    if (Uploads == "test-pack") {
      res.redirect("/v2/testpack-prescription-summary");
    }
    if (Uploads == "presc-files") {
      res.redirect("/v2/testpack-prescription-summary");
    }
  }),

  router.post("/v3/contact-answer", function (req, res) {
    var Uploads = req.session.data["contact"];
    if (Uploads == "primary-care") {
      res.redirect("/v3/prescription-summary");
    }

    if (Uploads == "secondary-care") {
      res.redirect("/v3/prescription-summary");
    }
    if (Uploads == "test-pack") {
      res.redirect("/v3/pack-prescription-summary");
    }
    if (Uploads == "presc-files") {
      res.redirect("/v3/pack-prescription-summary");
    }
    if (Uploads == "paste-files") {
      res.redirect("/v3/pack-prescription-summary");
    }
  }),

  // Add your routes here - above the module.exports line

  (module.exports = router)
);

//branchinng v2

//
//router.post(
// "/v2/contact-answer",
//function (req, res) {
//var Uploads = req.session.data["contact"];
//if (Uploads == "primary care") {
//    res.redirect("/v2/prescription-summary");
//  }

//   if (Uploads == "phone") {
//  res.redirect("/v2/prescription-summary");
//  }
//  if (Uploads == "text") {
//    res.redirect("/v2/testpack-prescription-summary");
//  }
//},

// Clear session data for admintoolV1 prototype
function clearAdminFormData(req) {
  delete req.session.data.ServiceNowNumber;
  delete req.session.data.NewODSCode;
  delete req.session.data["file-hint"];
}

router.get("/admintoolV1/clear-and-start", (req, res) => {
  clearAdminFormData(req);
  res.redirect("/admintoolV1/start-page");
});

router.get("/admintoolV1/clear-and-processing", (req, res) => {
  clearAdminFormData(req);
  res.redirect("/admintoolV1/processing-page");
});

// Clear session data for admintoolV1a prototype
function clearAdminFormData1a(req) {
  delete req.session.data.ServiceNowNumber;
  delete req.session.data.NewODSCode;
  delete req.session.data.OldODSCode;
  delete req.session.data.ServiceNowNumberRem;
  delete req.session.data.OldODSCodeRem;
  delete req.session.data["file-hint"];
}
router.get("/admintoolV1a/clear-and-start", (req, res) => {
  clearAdminFormData1a(req);
  res.redirect("/admintoolV1a/start-page");
});

router.get("/admintoolV1a/clear-and-processing", (req, res) => {
  clearAdminFormData1a(req);
  res.redirect("/admintoolV1a/processing-page");
});

function formatDateTime(date, timeZone) {
  return {
    date: date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone }),
    time: date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone }),
  };
}

router.post("/admintoolV1a/change-answer", function (req, res) {
  const data = req.session.data;
  let start, timeZone;

  if (data["contact"] === "now") {
    start = new Date();
    timeZone = "Europe/London";
  } else {
    const d = data.appointmentDate || {};
    // Built as UTC so the entered values are not shifted by the server's timezone
    start = new Date(Date.UTC(d.year, d.month - 1, d.day, d.hour, d.minute));
    timeZone = "UTC";
  }

  const end = new Date(start.getTime() + 15 * 60 * 1000);

  const s = formatDateTime(start, timeZone);
  const e = formatDateTime(end, timeZone);

  data.transferDate = s.date;
  data.transferTime = s.time;
  data.transferEndDate = e.date;
  data.transferEndTime = e.time;

  const isFuture = start.getTime() > Date.now();
  data.transferType = isFuture ? "scheduled" : "now";

  res.redirect("/admintoolV1a/check-details");
});

// Clear session data for admintoolV2 prototype
function clearAdminFormData2(req) {
  delete req.session.data.ServiceNowNumber;
  delete req.session.data.NewODSCode;
  delete req.session.data.OldODSCode;
  delete req.session.data.ServiceNowNumberRem;
  delete req.session.data.OldODSCodeRem;
  delete req.session.data["file-hint"];
}
router.get("/admintoolV2/clear-and-start", (req, res) => {
  clearAdminFormData2(req);
  res.redirect("/admintoolV2/start-page");
});

router.get("/admintoolV2/clear-and-processing", (req, res) => {
  clearAdminFormData2(req);
  res.redirect("/admintoolV2/processing-page");
});

function formatDateTime(date, timeZone) {
  return {
    date: date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone }),
    time: date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone }),
  };
}

router.post("/admintoolV2/change-answer", function (req, res) {
  const data = req.session.data;
  const timeZone = "Europe/London";
  const start = new Date();
  const end = new Date(start.getTime() + 15 * 60 * 1000);

  const s = formatDateTime(start, timeZone);
  const e = formatDateTime(end, timeZone);

  data.transferDate = s.date;
  data.transferTime = s.time;
  data.transferEndDate = e.date;
  data.transferEndTime = e.time;
  data.transferType = "now";

  res.redirect("/admintoolV2/check-details");
});

router.get("/admintoolV2/change-submitted", (req, res, next) => {
  const { recordType, recordIndex } = req.query;
  const lists = { transfer: req.session.data.transfers, removal: req.session.data.removals };
  const list = lists[recordType];

  if (list) {
    const record = list[Number(recordIndex)];
    if (!record) {
      return res.redirect("/admintoolV2/processing-page");
    }
    // Locals last for this request only, so manual journeys never see a stale record
    res.locals.record = record;
    res.locals.recordType = recordType;
  }

  next();
});

// Clear session data for admintoolV3 prototype
function clearAdminFormData2(req) {
  delete req.session.data.ServiceNowNumber;
  delete req.session.data.NewODSCode;
  delete req.session.data.OldODSCode;
  delete req.session.data.ServiceNowNumberRem;
  delete req.session.data.OldODSCodeRem;
  delete req.session.data["file-hint"];
}
router.get("/admintoolV3/clear-and-start", (req, res) => {
  clearAdminFormData2(req);
  res.redirect("/admintoolV3/start-page");
});

router.get("/admintoolV3/clear-and-processing", (req, res) => {
  clearAdminFormData2(req);
  res.redirect("/admintoolV3/processing-page");
});

function formatDateTime(date, timeZone) {
  return {
    date: date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone }),
    time: date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone }),
  };
}

function setTransferTimes(data) {
  const timeZone = "Europe/London";
  const start = new Date();
  const end = new Date(start.getTime() + 15 * 60 * 1000);

  const s = formatDateTime(start, timeZone);
  const e = formatDateTime(end, timeZone);

  data.transferDate = s.date;
  data.transferTime = s.time;
  data.transferEndDate = e.date;
  data.transferEndTime = e.time;
  data.transferType = "now";
}

router.post("/admintoolV3/change-answer", function (req, res) {
  setTransferTimes(req.session.data);
  res.redirect("/admintoolV3/check-details");
});

// The removal form submits straight to check-details, so set the times here

router.get("/admintoolV3/check-details", (req, res, next) => {
  if (req.query.nominationAction === "remove") {
    setTransferTimes(req.session.data);
  }
  next();
});

router.get("/admintoolV3/confirm", (req, res) => {
  const data = req.session.data;
  setTransferTimes(data);

  const isTransfer = data.nominationAction === "change";

  const submission = {
    serviceNowNumber: isTransfer
      ? data.ServiceNowNumber
      : data.ServiceNowNumberRem,
    submissionType: isTransfer ? "Transfer" : "Removal",
    oldPharmacyCode: isTransfer ? data.OldODSCode : data.OldODSCodeRem,
    ...(isTransfer ? { newPharmacyCode: data.NewODSCode } : {}),
    date: data.transferDate,
    time: data.transferTime,
    startedAt: `${data.transferDate} at ${data.transferTime}`,
    projectedEndAt: `${data.transferEndDate} at ${data.transferEndTime}`,
    submittedBy: "Leon S Kennedy",
    nhsNumbersToProcess: "10,000",
    nhsNumbersProcessed: "100",
    nhsNumbersRemoved: "100",
    userCreated: true
  };

  data.processingSubmissions = data.processingSubmissions || [];
  data.processingSubmissions.unshift(submission);

  res.redirect("/admintoolV3/change-submitted");
});

const ETHAN_SNOW = "SCTASK0311481";
const COMPLETE_AFTER_MS = 15 * 1000; //3*60*1000 is 3 mins

router.use("/admintoolV3", (req, res, next) => {
  const data = req.session.data;

  if (req.path === "/processing-page" && !data.processingFirstViewedAt) {
    data.processingFirstViewedAt = Date.now();
  }

  const elapsed = data.processingFirstViewedAt ? Date.now() - data.processingFirstViewedAt : 0;

  if (data.processingFirstViewedAt && !data.ethanCompleted && elapsed >= COMPLETE_AFTER_MS) {
    const list = data.processingSubmissions || [];
    // Find by ServiceNow number because new submissions are unshifted and shift the index
    const i = list.findIndex((p) => p.serviceNowNumber === ETHAN_SNOW);
    if (i !== -1) {
      const [p] = list.splice(i, 1);
      const finished = formatDateTime(new Date(), "Europe/London");
      data.transfers.unshift({
        date: p.date,
        serviceNowNumber: p.serviceNowNumber,
        oldPharmacyCode: p.oldPharmacyCode,
        newPharmacyCode: p.newPharmacyCode,
        nhsNumbersTransferred: p.nhsNumbersToProcess,
        submittedBy: p.submittedBy,
        startedAt: p.startedAt,
        finishedAt: `${finished.date} at ${finished.time}`,
        action: "None",
        isNew: true
      });
      data.newTransfers = true;
    }
    data.ethanCompleted = true;
  }

   if (
    req.path === "/change-submitted" &&
    req.query.recordType === "transfer" &&
    (data.transfers || [])[Number(req.query.recordIndex)]?.serviceNowNumber === ETHAN_SNOW
  ) {
    data.newTransfers = false;
  }

   res.locals.transferCompleteInMs =
    data.processingFirstViewedAt && !data.ethanCompleted
      ? Math.max(COMPLETE_AFTER_MS - elapsed, 1)
      : null;

  // The kit copies session data to res.locals before routes run
  res.locals.data.newTransfers = data.newTransfers;

  next();
});

router.get("/admintoolV3/change-submitted", (req, res, next) => {
  const { recordType, recordIndex } = req.query;
  const updated = formatDateTime(new Date(), "Europe/London");
  res.locals.lastUpdated = `${updated.date} at ${updated.time}`;
  const lists = { transfer: req.session.data.transfers, removal: req.session.data.removals, processing: req.session.data.processingSubmissions };
  const list = lists[recordType];

  if (list) {
    const record = list[Number(recordIndex)];
    if (!record) {
      return res.redirect("/admintoolV3/processing-page");
    }

    
       res.locals.record = record;
    res.locals.recordType = recordType;
    res.locals.recordIndex = recordIndex;

    if (recordType === "processing") {
      // Stale nominationAction from a previous journey would otherwise override the record's own type
      res.locals.data.nominationAction = record.submissionType === "Transfer" ? "change" : "remove";
    }
  }


  next();
});
router.get("/admintoolV3/spinner", (req, res, next) => {
  res.locals.logout = req.query.logout === "true";
  next();
});
router.get("/admintoolV3/clear-processing", (req, res) => {
  const data = req.session.data;
  const seededEthan = require("./data/session-data-defaults").processingSubmissions
    .find((p) => p.serviceNowNumber === ETHAN_SNOW);

  const fmt = (offsetMs) => {
    const d = new Date(Date.now() + offsetMs);
    return {
      date: d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/London" }),
      time: d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" }),
    };
  };
  const start = fmt(-5 * 60 * 1000);
  const end = fmt(10 * 60 * 1000);

  data.transfers = (data.transfers || []).filter((t) => t.serviceNowNumber !== ETHAN_SNOW);
  data.processingSubmissions = (data.processingSubmissions || [])
    .filter((p) => !p.userCreated && p.serviceNowNumber !== ETHAN_SNOW);

  data.processingSubmissions.unshift({
    ...seededEthan,
    date: start.date,
    time: start.time,
    startedAt: `${start.date} at ${start.time}`,
    projectedEndAt: `${end.date} at ${end.time}`
  });

  delete data.processingFirstViewedAt;
  delete data.ethanCompleted;
  delete data.newTransfers;
  clearAdminFormData2(req);
  res.redirect("/admintoolV3/start-page");
});

//v4 routes
// Clear session data for admintoolV3 prototype
function clearAdminFormData2(req) {
  delete req.session.data.ServiceNowNumber;
  delete req.session.data.NewODSCode;
  delete req.session.data.OldODSCode;
  delete req.session.data.ServiceNowNumberRem;
  delete req.session.data.OldODSCodeRem;
  delete req.session.data["file-transfer"];
  delete req.session.data["file-remove"];
}
router.get("/admintoolV4/clear-and-start", (req, res) => {
  clearAdminFormData2(req);
  res.redirect("/admintoolV4/start-page");
});

router.get("/admintoolV4/clear-and-processing", (req, res) => {
  clearAdminFormData2(req);
  res.redirect("/admintoolV4/processing-page");
});

function formatDateTime(date, timeZone) {
  return {
    date: date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone }),
    time: date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone }),
  };
}

function setTransferTimes(data) {
  const timeZone = "Europe/London";
  const start = new Date();
  const end = new Date(start.getTime() + 15 * 60 * 1000);

  const s = formatDateTime(start, timeZone);
  const e = formatDateTime(end, timeZone);

  data.transferDate = s.date;
  data.transferTime = s.time;
  data.transferEndDate = e.date;
  data.transferEndTime = e.time;
  data.transferType = "now";
}

router.post("/admintoolV4/change-answer", function (req, res) {
  setTransferTimes(req.session.data);
  res.redirect("/admintoolV4/check-details");
});

// The removal form submits straight to check-details, so set the times here

router.get("/admintoolV4/check-details", (req, res, next) => {
  if (req.query.nominationAction === "remove") {
    setTransferTimes(req.session.data);
  }
  next();
});

router.get("/admintoolV4/confirm", (req, res) => {
  const data = req.session.data;
  setTransferTimes(data);

  const isTransfer = data.nominationAction === "change";

  const submission = {
    serviceNowNumber: isTransfer
      ? data.ServiceNowNumber
      : data.ServiceNowNumberRem,
    submissionType: isTransfer ? "Transfer" : "Removal",
    oldPharmacyCode: isTransfer ? data.OldODSCode : data.OldODSCodeRem,
    oldPharmacyName: "West Ealing Pharmacy",
    ...(isTransfer ? { newPharmacyCode: data.NewODSCode, newPharmacyName: "Superdrug Pharmacy (West Ealing)" } : {}),
    date: data.transferDate,
    time: data.transferTime,
    startedAt: `${data.transferDate} at ${data.transferTime}`,
    projectedEndAt: `${data.transferEndDate} at ${data.transferEndTime}`,
    submittedBy: "Leon S Kennedy",
    nhsNumbersToProcess: "10,000",
    nhsNumbersProcessed: "100",
    nhsNumbersRemoved: "100",
    userCreated: true,
    isNew: true
  };

  data.processingSubmissions = data.processingSubmissions || [];
  data.processingSubmissions.unshift(submission);
  data.newSubmissionBadge = true;

  res.redirect("/admintoolV4/change-submitted");
});

const ETHAN_SNOW1 = "SCTASK0311481";
const CROYDON_SNOW = "SCTASK0322481";
const RESETTABLE_SNOWS = [ETHAN_SNOW1, CROYDON_SNOW];
const COMPLETE_AFTER_MS1 = 15 * 1000; //3*60*1000 is 3 mins

// Find by ServiceNow number because new submissions are unshifted and shift the index
function completeTransfer(data, serviceNowNumber, isNew) {
  const list = data.processingSubmissions || [];
  const i = list.findIndex((p) => p.serviceNowNumber === serviceNowNumber);
  if (i === -1) return false;
  const [p] = list.splice(i, 1);
  const finished = formatDateTime(new Date(), "Europe/London");
  data.transfers.unshift({
    date: p.date,
    serviceNowNumber: p.serviceNowNumber,
    oldPharmacyCode: p.oldPharmacyCode,
    oldPharmacyName: p.oldPharmacyName || p.OldPharmacyName,
    newPharmacyCode: p.newPharmacyCode,
    newPharmacyName: p.newPharmacyName || p.NewPharmacyName,
    nhsNumbersTransferred: p.nhsNumbersToProcess,
    submittedBy: p.submittedBy,
    startedAt: p.startedAt,
    finishedAt: `${finished.date} at ${finished.time}`,
    action: "None",
    isNew
  });
  return true;
}

// The record page sends the user here after 15s via the spinner
router.get("/admintoolV4/finish-transfer", (req, res) => {
  completeTransfer(req.session.data, CROYDON_SNOW, false);
  res.redirect("/admintoolV4/change-submitted?recordType=transfer&recordIndex=0");
});

router.use("/admintoolV4", (req, res, next) => {
  const data = req.session.data;

  if (req.path === "/processing-page" && !data.processingFirstViewedAt) {
    data.processingFirstViewedAt = Date.now();
  }

  const elapsed = data.processingFirstViewedAt ? Date.now() - data.processingFirstViewedAt : 0;

  if (data.processingFirstViewedAt && !data.ethanCompleted && elapsed >= COMPLETE_AFTER_MS1) {
    if (completeTransfer(data, ETHAN_SNOW1, true)) {
      data.newTransfers = true;
    }
    data.ethanCompleted = true;
  }

   if (
    req.path === "/change-submitted" &&
    req.query.recordType === "transfer" &&
    (data.transfers || [])[Number(req.query.recordIndex)]?.serviceNowNumber === ETHAN_SNOW1
  ) {
    data.newTransfers = false;
  }

   res.locals.transferCompleteInMs =
    data.processingFirstViewedAt && !data.ethanCompleted
      ? Math.max(COMPLETE_AFTER_MS1 - elapsed, 1)
      : null;

  // Nav badge clears on reaching the processing page; the tab badge still shows on that first render
  if (req.path === "/processing-page") {
    res.locals.showTabBadge = data.newSubmissionBadge;
    data.newSubmissionBadge = false;
  }

  // The "New" status only clears when its View link is clicked
  if (req.path === "/change-submitted" && req.query.recordType === "processing") {
    const rec = (data.processingSubmissions || [])[Number(req.query.recordIndex)];
    if (rec) rec.isNew = false;
  }

  // The kit copies session data to res.locals before routes run
  res.locals.data.newTransfers = data.newTransfers;
  res.locals.data.newSubmissionBadge = data.newSubmissionBadge;

  next();
});

router.get("/admintoolV4/change-submitted", (req, res, next) => {
  const { recordType, recordIndex } = req.query;
  const updated = formatDateTime(new Date(), "Europe/London");
  res.locals.lastUpdated = `${updated.date} at ${updated.time}`;
  const lists = { transfer: req.session.data.transfers, removal: req.session.data.removals, processing: req.session.data.processingSubmissions };
  const list = lists[recordType];

  if (list) {
    const record = list[Number(recordIndex)];
    if (!record) {
      return res.redirect("/admintoolV4/processing-page");
    }

    
       res.locals.record = record;
    res.locals.recordType = recordType;
    res.locals.recordIndex = recordIndex;

    if (recordType === "processing") {
      // Stale nominationAction from a previous journey would otherwise override the record's own type
      res.locals.data.nominationAction = record.submissionType === "Transfer" ? "change" : "remove";
    }
  }


  next();
});
router.get("/admintoolV4/spinner", (req, res, next) => {
  res.locals.logout = req.query.logout === "true";
  if (req.query.complete === CROYDON_SNOW) {
    res.locals.redirectTo = "/admintoolV4/finish-transfer";
  }
  next();
});
router.get("/admintoolV4/clear-processing", (req, res) => {
  const data = req.session.data;
  const seeded = require("./data/session-data-defaults").processingSubmissions;

  const fmt = (offsetMs) => {
    const d = new Date(Date.now() + offsetMs);
    return {
      date: d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/London" }),
      time: d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" }),
    };
  };
  const start = fmt(-5 * 60 * 1000);
  const end = fmt(10 * 60 * 1000);

  data.transfers = (data.transfers || []).filter((t) => !RESETTABLE_SNOWS.includes(t.serviceNowNumber));
  data.processingSubmissions = (data.processingSubmissions || [])
    .filter((p) => !p.userCreated && !RESETTABLE_SNOWS.includes(p.serviceNowNumber));

  // Reverse so the seeded order survives unshift
  for (const snow of [...RESETTABLE_SNOWS].reverse()) {
    data.processingSubmissions.unshift({
      ...seeded.find((p) => p.serviceNowNumber === snow),
      date: start.date,
      time: start.time,
      startedAt: `${start.date} at ${start.time}`,
      projectedEndAt: `${end.date} at ${end.time}`
    });
  }

  delete data.processingFirstViewedAt;
  delete data.ethanCompleted;
  delete data.newTransfers;
  delete data.newSubmissionBadge;
  clearAdminFormData2(req);
  res.redirect("/admintoolV4/start-page");
});

const START_PAGE_ERRORS = {
  "empty-service-now":     { field: "ServiceNowNumber",    text: "Enter a ServiceNow number" },
  "empty-old-ods":         { field: "OldODSCode",          text: "Enter the current pharmacy code" },
  "empty-new-ods":         { field: "NewODSCode",          text: "Enter the new pharmacy code" },
  "empty-file":            { field: "file-transfer",       text: "Select a file of NHS numbers" },
  "empty-service-now-rem": { field: "ServiceNowNumberRem", text: "Enter a ServiceNow number" },
  "empty-old-ods-rem":     { field: "OldODSCodeRem",       text: "Enter the pharmacy code" },
  "empty-file-rem":        { field: "file-remove",         text: "Select a file of NHS numbers" }
};
const REMOVE_TAB_FIELDS = ["ServiceNowNumberRem", "OldODSCodeRem", "file-remove"];

router.get("/admintoolV4/start-page", (req, res, next) => {
  // Supports ?error=a,b or ?error=a&error=b
  const codes = [].concat(req.query.error || []).flatMap((c) => String(c).split(","));
  const errors = {};
  for (const code of codes) {
    const e = START_PAGE_ERRORS[code];
    if (e) errors[e.field] = e.text;
  }
  res.locals.errors = errors;
  const errorList = Object.entries(errors).map(([field, text]) => ({ text, href: "#" + field }));
  res.locals.errorList = errorList;
  res.locals.transferErrorList = errorList.filter((e) => !REMOVE_TAB_FIELDS.includes(e.href.slice(1)));
  res.locals.removeErrorList = errorList.filter((e) => REMOVE_TAB_FIELDS.includes(e.href.slice(1)));
  res.locals.removeTabHasErrors = res.locals.removeErrorList.length > 0;
  next();
});

router.get("/admintoolV4/end-page", (req, res) => {
  const error = ["404", "500"].includes(req.query.error) ? req.query.error : null;
  res.render("admintoolV4/end-page", { error });
});

//routes for V5
// Clear session data for admintoolV3 prototype
function clearAdminFormData2(req) {
  delete req.session.data.ServiceNowNumber;
  delete req.session.data.NewODSCode;
  delete req.session.data.OldODSCode;
  delete req.session.data.ServiceNowNumberRem;
  delete req.session.data.OldODSCodeRem;
  delete req.session.data["file-transfer"];
  delete req.session.data["file-remove"];
}
router.get("/admintoolV5/clear-and-start", (req, res) => {
  clearAdminFormData2(req);
  res.redirect("/admintoolV5/start-page");
});

router.get("/admintoolV5/clear-and-processing", (req, res) => {
  clearAdminFormData2(req);
  res.redirect("/admintoolV5/processing-page");
});

function formatDateTime(date, timeZone) {
  return {
    date: date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone }),
    time: date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone }),
  };
}

function setTransferTimes(data) {
  const timeZone = "Europe/London";
  const start = new Date();
  const end = new Date(start.getTime() + 15 * 60 * 1000);

  const s = formatDateTime(start, timeZone);
  const e = formatDateTime(end, timeZone);

  data.transferDate = s.date;
  data.transferTime = s.time;
  data.transferEndDate = e.date;
  data.transferEndTime = e.time;
  data.transferType = "now";
}

router.post("/admintoolV5/change-answer", function (req, res) {
  setTransferTimes(req.session.data);
  res.redirect("/admintoolV5/check-details");
});

// The removal form submits straight to check-details, so set the times here

router.get("/admintoolV5/check-details", (req, res, next) => {
  if (req.query.nominationAction === "remove") {
    setTransferTimes(req.session.data);
  }
  next();
});

router.get("/admintoolV5/confirm", (req, res) => {
  const data = req.session.data;
  setTransferTimes(data);

  const isTransfer = data.nominationAction === "change";

  const submission = {
    serviceNowNumber: isTransfer
      ? data.ServiceNowNumber
      : data.ServiceNowNumberRem,
    submissionType: isTransfer ? "Transfer" : "Removal",
    oldPharmacyCode: isTransfer ? data.OldODSCode : data.OldODSCodeRem,
    oldPharmacyName: "West Ealing Pharmacy",
    ...(isTransfer ? { newPharmacyCode: data.NewODSCode, newPharmacyName: "Superdrug Pharmacy (West Ealing)" } : {}),
    date: data.transferDate,
    time: data.transferTime,
    startedAt: `${data.transferDate} at ${data.transferTime}`,
    projectedEndAt: `${data.transferEndDate} at ${data.transferEndTime}`,
    submittedBy: "Leon S Kennedy",
    nhsNumbersToProcess: "10,000",
    nhsNumbersProcessed: "100",
    nhsNumbersRemoved: "100",
    userCreated: true,
    isNew: true
  };

  data.processingSubmissions = data.processingSubmissions || [];
  data.processingSubmissions.unshift(submission);
  data.newSubmissionBadge = true;

  res.redirect("/admintoolV5/change-submitted");
});

const ETHAN_SNOW2 = "SCTASK0311481";
const CROYDON_SNOW2 = "SCTASK0322481";
const RESETTABLE_SNOWS2 = [ETHAN_SNOW2, CROYDON_SNOW2];
const COMPLETE_AFTER_MS2 = 15 * 1000; //3*60*1000 is 3 mins

// Find by ServiceNow number because new submissions are unshifted and shift the index
function completeTransfer(data, serviceNowNumber, isNew) {
  const list = data.processingSubmissions || [];
  const i = list.findIndex((p) => p.serviceNowNumber === serviceNowNumber);
  if (i === -1) return false;
  const [p] = list.splice(i, 1);
  const finished = formatDateTime(new Date(), "Europe/London");
  data.transfers.unshift({
    date: p.date,
    serviceNowNumber: p.serviceNowNumber,
    oldPharmacyCode: p.oldPharmacyCode,
    oldPharmacyName: p.oldPharmacyName || p.OldPharmacyName,
    newPharmacyCode: p.newPharmacyCode,
    newPharmacyName: p.newPharmacyName || p.NewPharmacyName,
    nhsNumbersTransferred: p.nhsNumbersToProcess,
    submittedBy: p.submittedBy,
    startedAt: p.startedAt,
    finishedAt: `${finished.date} at ${finished.time}`,
    action: "None",
    isNew
  });
  return true;
}

// The record page sends the user here after 15s via the spinner
router.get("/admintoolV5/finish-transfer", (req, res) => {
  completeTransfer(req.session.data, CROYDON_SNOW2, false);
  res.redirect("/admintoolV5/change-submitted?recordType=transfer&recordIndex=0");
});

router.use("/admintoolV5", (req, res, next) => {
  const data = req.session.data;

  if (req.path === "/processing-page" && !data.processingFirstViewedAt) {
    data.processingFirstViewedAt = Date.now();
  }

  const elapsed = data.processingFirstViewedAt ? Date.now() - data.processingFirstViewedAt : 0;

  if (data.processingFirstViewedAt && !data.ethanCompleted && elapsed >= COMPLETE_AFTER_MS2) {
    if (completeTransfer(data, ETHAN_SNOW2, true)) {
      data.newTransfers = true;
    }
    data.ethanCompleted = true;
  }

   if (
    req.path === "/change-submitted" &&
    req.query.recordType === "transfer" &&
    (data.transfers || [])[Number(req.query.recordIndex)]?.serviceNowNumber === ETHAN_SNOW2
  ) {
    data.newTransfers = false;
  }

   res.locals.transferCompleteInMs =
    data.processingFirstViewedAt && !data.ethanCompleted
      ? Math.max(COMPLETE_AFTER_MS2 - elapsed, 1)
      : null;

  // Nav badge clears on reaching the processing page; the tab badge still shows on that first render
  if (req.path === "/processing-page") {
    res.locals.showTabBadge = data.newSubmissionBadge;
    data.newSubmissionBadge = false;
  }

  // The "New" status only clears when its View link is clicked
  if (req.path === "/change-submitted" && req.query.recordType === "processing") {
    const rec = (data.processingSubmissions || [])[Number(req.query.recordIndex)];
    if (rec) rec.isNew = false;
  }

  // The kit copies session data to res.locals before routes run
  res.locals.data.newTransfers = data.newTransfers;
  res.locals.data.newSubmissionBadge = data.newSubmissionBadge;

  next();
});

router.get("/admintoolV5/change-submitted", (req, res, next) => {
  const { recordType, recordIndex } = req.query;
  const updated = formatDateTime(new Date(), "Europe/London");
  res.locals.lastUpdated = `${updated.date} at ${updated.time}`;
  const lists = { transfer: req.session.data.transfers, removal: req.session.data.removals, processing: req.session.data.processingSubmissions };
  const list = lists[recordType];

  if (list) {
    const record = list[Number(recordIndex)];
    if (!record) {
      return res.redirect("/admintoolV5/processing-page");
    }

    
       res.locals.record = record;
    res.locals.recordType = recordType;
    res.locals.recordIndex = recordIndex;

    if (recordType === "processing") {
      // Stale nominationAction from a previous journey would otherwise override the record's own type
      res.locals.data.nominationAction = record.submissionType === "Transfer" ? "change" : "remove";
    }
  }


  next();
});
router.get("/admintoolV5/spinner", (req, res, next) => {
  res.locals.logout = req.query.logout === "true";
  if (req.query.complete === CROYDON_SNOW2) {
    res.locals.redirectTo = "/admintoolV5/finish-transfer";
  }
  next();
});
router.get("/admintoolV5/clear-processing", (req, res) => {
  const data = req.session.data;
  const seeded = require("./data/session-data-defaults").processingSubmissions;

  const fmt = (offsetMs) => {
    const d = new Date(Date.now() + offsetMs);
    return {
      date: d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/London" }),
      time: d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" }),
    };
  };
  const start = fmt(-5 * 60 * 1000);
  const end = fmt(10 * 60 * 1000);

  data.transfers = (data.transfers || []).filter((t) => !RESETTABLE_SNOWS2.includes(t.serviceNowNumber));
  data.processingSubmissions = (data.processingSubmissions || [])
    .filter((p) => !p.userCreated && !RESETTABLE_SNOWS2.includes(p.serviceNowNumber));

  // Reverse so the seeded order survives unshift
  for (const snow of [...RESETTABLE_SNOWS2].reverse()) {
    data.processingSubmissions.unshift({
      ...seeded.find((p) => p.serviceNowNumber === snow),
      date: start.date,
      time: start.time,
      startedAt: `${start.date} at ${start.time}`,
      projectedEndAt: `${end.date} at ${end.time}`
    });
  }

  delete data.processingFirstViewedAt;
  delete data.ethanCompleted;
  delete data.newTransfers;
  delete data.newSubmissionBadge;
  clearAdminFormData2(req);
  res.redirect("/admintoolV5/start-page");
});

const START_PAGE_ERRORS2 = {
  "empty-service-now":     { field: "ServiceNowNumber",    text: "Enter a ServiceNow number" },
  "empty-old-ods":         { field: "OldODSCode",          text: "Enter the current pharmacy code" },
  "empty-new-ods":         { field: "NewODSCode",          text: "Enter the new pharmacy code" },
  "empty-file":            { field: "file-transfer",       text: "Select a file of NHS numbers" },
  "empty-service-now-rem": { field: "ServiceNowNumberRem", text: "Enter a ServiceNow number" },
  "empty-old-ods-rem":     { field: "OldODSCodeRem",       text: "Enter the pharmacy code" },
  "empty-file-rem":        { field: "file-remove",         text: "Select a file of NHS numbers" }
};
const REMOVE_TAB_FIELDS2 = ["ServiceNowNumberRem", "OldODSCodeRem", "file-remove"];

router.get("/admintoolV5/start-page", (req, res, next) => {
  // Supports ?error=a,b or ?error=a&error=b
  const codes = [].concat(req.query.error || []).flatMap((c) => String(c).split(","));
  const errors = {};
  for (const code of codes) {
    const e = START_PAGE_ERRORS2[code];
    if (e) errors[e.field] = e.text;
  }
  res.locals.errors = errors;
  const errorList = Object.entries(errors).map(([field, text]) => ({ text, href: "#" + field }));
  res.locals.errorList = errorList;
  res.locals.transferErrorList = errorList.filter((e) => !REMOVE_TAB_FIELDS2.includes(e.href.slice(1)));
  res.locals.removeErrorList = errorList.filter((e) => REMOVE_TAB_FIELDS2.includes(e.href.slice(1)));
  res.locals.removeTabHasErrors = res.locals.removeErrorList.length > 0;
  next();
});

router.get("/admintoolV5/end-page", (req, res) => {
  const error = ["404", "500"].includes(req.query.error) ? req.query.error : null;
  res.render("admintoolV5/end-page", { error });
});

// Test Tool V1 Routes
// Test Tool V1 Routes
// Helper function to calculate age
function calculatePatientAge(dateOfBirthString) {
  if (!dateOfBirthString) return null;
  
  const birthDate = new Date(dateOfBirthString.trim());
  const today = new Date();
  
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
}
router.get("/testtoolv1/start-page", (req, res) => {
  // Calculate age for each patient
  const testPatients = (req.session.data.testPatients || []).map(patient => {
    let age = null;
    
    if (patient.dateOfBirth) {
      age = calculatePatientAge(patient.dateOfBirth);
    }
    
    return {
      ...patient,
      age: age
    };
  });
  
  res.render("testtoolv1/start-page", {
    testPatients: testPatients
  });
});

router.get("/testtoolv1/my-test-prescriptions", (req, res) => {
  res.render("testtoolv1/my-test-prescriptions", {
    savedPrescriptions: req.session.testToolPrescriptions || []
  });
});

function createTestPrescriptionId(savedPrescriptions) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let id;
  do {
    id = Array.from({ length: 3 }, () =>
      Array.from({ length: 6 }, () => alphabet[randomInt(alphabet.length)]).join('')
    ).join('-');
  } while (savedPrescriptions.some(prescription => prescription.id === id));
  return id;
}

function getNumberOfIssues(body, prescriptionType) {
  if (!['Electronic repeat dispensing (eRD)', 'Repeat'].includes(prescriptionType)) return null;
  const value = prescriptionType === 'Repeat' ? body.repeatIssues : body.erdIssues;
  if (typeof value !== 'string' || !/^[0-9]+$/.test(value.trim())) return NaN;
  return Number(value);
}

router.post("/testtoolv1/create-prescription", (req, res) => {
  const data = req.session.data;
  const numberOfIssues = getNumberOfIssues(req.body, data['presc-type']);
  if (numberOfIssues !== null && (!Number.isSafeInteger(numberOfIssues) || numberOfIssues < 1)) {
    return res.status(400).send('Please enter a whole number of issues greater than zero');
  }
  const selectedPatientValue = data.selectTestPatient;
  
  // Get the test patients from the session data defaults
  const testPatients = req.session.data.testPatients || [];
  
  // Find the selected patient
  let selectedPatient = null;
  if (selectedPatientValue && selectedPatientValue !== "random") {
    selectedPatient = testPatients.find(
      p => p.name.toLowerCase().replace(/\s+/g, '-') === selectedPatientValue
    );
  }
  
  // If random is selected or patient not found, pick a random one
  if (!selectedPatient) {
    selectedPatient = testPatients[Math.floor(Math.random() * testPatients.length)];
  }
  
  // Store the selected patient data in the session
  if (selectedPatient) {
    data.selectedPatient = selectedPatient;
  }
  
  const today = new Date();

  // Capture radio button values and store them
  data.prescriptionDetails = {
    nominationType: data.nomination,           // 'yes', 'no'
    nominatedSite: data.nomination === 'One-off nomination'
      ? (data.testPharmacies || []).find(pharmacy => pharmacy.pharmacyCode === data.selectTestPharmacy)
      : null,
    numberOfItems: data.item,                  // 'yes', 'no' (you may need to adjust based on your radio values)
    prescriptionType: data['presc-type'],      // 'yes', 'no'
    numberOfIssues,
    controlledDrugs: data.cd,                  // 'yes', 'no'
    cancelledItems: data.cancelled,            // 'yes', 'no'
    issueDate: formatDateLong(today),
    issueDay: today.getDate(),
    issueMonth: today.getMonth() + 1,
    issueYear: today.getFullYear()
  };
  req.session.testToolDraftId = createTestPrescriptionId(req.session.testToolPrescriptions || []);
  
  res.redirect("/testtoolv1/generated-prescription");
});

router.post("/testtoolv1/update-prescription", (req, res) => {
  if (!req.session.testToolDraftId || req.body._draftId !== req.session.testToolDraftId) {
    return res.redirect("/testtoolv1/start-page");
  }
  const data = req.session.data;
  const day = Number(req.body.issueDay);
  const month = Number(req.body.issueMonth);
  const year = Number(req.body.issueYear);
  const issueDate = new Date(year, month - 1, day);
  const nominationType = req.body['presc-nom-edit'];
  const prescriptionType = req.body['presc-type-edit'];
  const numberOfIssues = getNumberOfIssues(req.body, prescriptionType);
  const nominatedSite = nominationType === 'One-off nomination'
    ? (data.testPharmacies || []).find(pharmacy => pharmacy.pharmacyCode === req.body.nominatedSite)
    : null;

  if (!day || !month || !year || issueDate.getDate() !== day || issueDate.getMonth() !== month - 1 || issueDate.getFullYear() !== year) {
    return res.status(400).send('Please enter a real issue date');
  }
  if (!['Non-nominated', 'Nominated', 'One-off nomination'].includes(nominationType) ||
      !['Acute', 'Electronic repeat dispensing (eRD)', 'Repeat'].includes(prescriptionType)) {
    return res.status(400).send('Please select a prescription type and nomination type');
  }
  if (nominationType === 'One-off nomination' && !nominatedSite) {
    return res.status(400).send('Please select a test pharmacy');
  }
  if (numberOfIssues !== null && (!Number.isSafeInteger(numberOfIssues) || numberOfIssues < 1)) {
    return res.status(400).send('Please enter a whole number of issues greater than zero');
  }

  data.prescriptionDetails = {
    ...data.prescriptionDetails,
    nominationType,
    nominatedSite,
    prescriptionType,
    numberOfIssues,
    issueDate: formatDateLong(issueDate),
    issueDay: day,
    issueMonth: month,
    issueYear: year
  };
  res.redirect("/testtoolv1/generated-prescription");
});

// Formats a date as "6 August 2025"
function formatDateLong(date) {
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

router.get("/testtoolv1/generated-prescription", (req, res) => {
  if (!req.session.testToolDraftId) return res.redirect("/testtoolv1/start-page");
  const data = req.session.data;
  let selectedPatient = data.selectedPatient || {};
  const prescriptionDetails = data.prescriptionDetails || {};
  const testPatients = (data.testPatients || []).map(patient => ({
    ...patient,
    age: calculatePatientAge(patient.dateOfBirth)
  }));
  const testPrescribers = data.testPrescribers || [];
  const testMedications = data.testMedications || [];

  const includeControlled = (prescriptionDetails.controlledDrugs || '').toLowerCase() === 'yes';
  const itemCounts = { One: 1, Two: 2, Three: 3, Four: 4 };
  const itemCount = itemCounts[prescriptionDetails.numberOfItems] || 1;

  const isControlled = med => med.controlledDrug === 'Yes';
  const availableMedications = includeControlled
    ? testMedications
    : testMedications.filter(med => !isControlled(med));

  // Exactly one controlled drug when requested, the rest non-controlled
  const prescriptionItems = [];
  if (includeControlled) {
    const controlled = testMedications.find(isControlled);
    if (controlled) prescriptionItems.push(controlled);
  }
  for (const med of testMedications.filter(med => !isControlled(med))) {
    if (prescriptionItems.length >= itemCount) break;
    prescriptionItems.push(med);
  }
  
  // Add age calculation to selectedPatient
  if (selectedPatient.dateOfBirth) {
    selectedPatient = {
      ...selectedPatient,
      age: calculatePatientAge(selectedPatient.dateOfBirth)
    };
  }
  
  res.render("testtoolv1/generated-prescription", {
    draftId: req.session.testToolDraftId,
    selectedPatient: selectedPatient,
    prescriptionDetails: prescriptionDetails,
    testPatients: testPatients,
    testPrescribers: testPrescribers,
    availableMedications: availableMedications,
    prescriptionItems: prescriptionItems
  });
});

router.post("/testtoolv1/sign-prescription", (req, res) => {
  const { _draftId: draftId, _reviewData: reviewData } = req.body || {};
  const savedPrescriptions = req.session.testToolPrescriptions || [];
  const existing = savedPrescriptions.find(prescription => prescription.id === draftId);
  if (existing) return res.redirect(`/testtoolv1/final-test-data/${existing.id}`);
  if (!draftId || draftId !== req.session.testToolDraftId) {
    return res.redirect("/testtoolv1/start-page");
  }

  let review;
  try {
    review = JSON.parse(reviewData);
  } catch {
    return res.status(400).send('Could not read the prescription review');
  }
  if (!review || !Array.isArray(review.patient) || !Array.isArray(review.prescriber) ||
      !Array.isArray(review.items) || review.items.length < 1 || review.items.length > 4 ||
      ![review.patient, review.prescriber, ...review.items].every(rows =>
        Array.isArray(rows) && rows.every(row => Array.isArray(row) && row.length === 2 &&
          row.every(value => typeof value === 'string')))) {
    return res.status(400).send('Could not read the prescription review');
  }

  req.session.testToolPrescriptions = [{
    id: draftId,
    details: req.session.data.prescriptionDetails,
    review
  }, ...savedPrescriptions];
  delete req.session.testToolDraftId;
  res.redirect(`/testtoolv1/final-test-data/${draftId}`);
});

router.get(["/testtoolv1/final-test-data", "/testtoolv1/final-test-data.html", "/testtoolv1/final-test-data/:id"], (req, res) => {
  const savedPrescriptions = req.session.testToolPrescriptions || [];
  const prescription = req.params.id
    ? savedPrescriptions.find(record => record.id === req.params.id)
    : savedPrescriptions[0];
  if (!prescription) return res.redirect("/testtoolv1/start-page");
  res.render("testtoolv1/final-test-data", { prescription });
});

router.post("/testtoolv1/clear-data", (req, res) => {
  delete req.session.testToolPrescriptions;
  delete req.session.testToolDraftId;
  const data = req.session.data;
  for (const key of ['selectedPatient', 'prescriptionDetails', 'singlePrescription', 'selectTestPatient',
    'nomination', 'selectTestPharmacy', 'item', 'presc-type', 'erdIssues', 'repeatIssues', 'cd', 'cancelled',
    'issueDay', 'issueMonth', 'issueYear', 'presc-type-edit', 'presc-nom-edit', 'nominatedSite']) {
    delete data[key];
  }
  res.redirect("/testtoolv1/start-page");
});

//MVP routes

// Clear session data for admintoolV3 prototype
function clearAdminFormData2(req) {
  delete req.session.data.ServiceNowNumber;
  delete req.session.data.NewODSCode;
  delete req.session.data.OldODSCode;
  delete req.session.data.ServiceNowNumberRem;
  delete req.session.data.OldODSCodeRem;
  delete req.session.data["file-transfer"];
  delete req.session.data["file-remove"];
}
router.get("/admintoolMVP/clear-and-start", (req, res) => {
  clearAdminFormData2(req);
  res.redirect("/admintoolMVP/start-page");
});

router.get("/admintoolMVP/clear-and-processing", (req, res) => {
  clearAdminFormData2(req);
  res.redirect("/admintoolMVP/processing-page");
});

function formatDateTime(date, timeZone) {
  return {
    date: date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone }),
    time: date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone }),
  };
}

function setTransferTimes(data) {
  const timeZone = "Europe/London";
  const start = new Date();
  const end = new Date(start.getTime() + 15 * 60 * 1000);

  const s = formatDateTime(start, timeZone);
  const e = formatDateTime(end, timeZone);

  data.transferDate = s.date;
  data.transferTime = s.time;
  data.transferEndDate = e.date;
  data.transferEndTime = e.time;
  data.transferType = "now";
}

router.post("/admintoolMVP/change-answer", function (req, res) {
  setTransferTimes(req.session.data);
  res.redirect("/admintoolMVP/check-details");
});

// The removal form submits straight to check-details, so set the times here

router.get("/admintoolMVP/check-details", (req, res, next) => {
  if (req.query.nominationAction === "remove") {
    setTransferTimes(req.session.data);
  }
  next();
});

router.get("/admintoolMVP/confirm", (req, res) => {
  const data = req.session.data;
  setTransferTimes(data);

  const isTransfer = data.nominationAction === "change";

  const submission = {
    serviceNowNumber: isTransfer
      ? data.ServiceNowNumber
      : data.ServiceNowNumberRem,
    submissionType: isTransfer ? "Transfer" : "Removal",
    oldPharmacyCode: isTransfer ? data.OldODSCode : data.OldODSCodeRem,
    oldPharmacyName: "West Ealing Pharmacy",
    ...(isTransfer ? { newPharmacyCode: data.NewODSCode, newPharmacyName: "Superdrug Pharmacy (West Ealing)" } : {}),
    date: data.transferDate,
    time: data.transferTime,
    startedAt: `${data.transferDate} at ${data.transferTime}`,
    projectedEndAt: `${data.transferEndDate} at ${data.transferEndTime}`,
    submittedBy: "Leon S Kennedy",
    nhsNumbersToProcess: "10,000",
    nhsNumbersProcessed: "100",
    nhsNumbersRemoved: "100",
    userCreated: true,
    isNew: true
  };

  data.processingSubmissions = data.processingSubmissions || [];
  data.processingSubmissions.unshift(submission);
  data.newSubmissionBadge = true;

  res.redirect("/admintoolMVP/change-submitted");
});

const ETHAN_SNOW3 = "SCTASK0311481";
const CROYDON_SNOW3 = "SCTASK0322481";
const RESETTABLE_SNOWS3 = [ETHAN_SNOW3, CROYDON_SNOW3];
const COMPLETE_AFTER_MS3 = 15 * 1000; //3*60*1000 is 3 mins

// Find by ServiceNow number because new submissions are unshifted and shift the index
function completeTransfer(data, serviceNowNumber, isNew) {
  const list = data.processingSubmissions || [];
  const i = list.findIndex((p) => p.serviceNowNumber === serviceNowNumber);
  if (i === -1) return false;
  const [p] = list.splice(i, 1);
  const finished = formatDateTime(new Date(), "Europe/London");
  data.transfers.unshift({
    date: p.date,
    serviceNowNumber: p.serviceNowNumber,
    oldPharmacyCode: p.oldPharmacyCode,
    oldPharmacyName: p.oldPharmacyName || p.OldPharmacyName,
    newPharmacyCode: p.newPharmacyCode,
    newPharmacyName: p.newPharmacyName || p.NewPharmacyName,
    nhsNumbersTransferred: p.nhsNumbersToProcess,
    submittedBy: p.submittedBy,
    startedAt: p.startedAt,
    finishedAt: `${finished.date} at ${finished.time}`,
    action: "None",
    isNew
  });
  return true;
}

// The record page sends the user here after 15s via the spinner
router.get("/admintoolMVP/finish-transfer", (req, res) => {
  completeTransfer(req.session.data, CROYDON_SNOW, false);
  res.redirect("/admintoolMVP/change-submitted?recordType=transfer&recordIndex=0");
});

router.use("/admintoolMVP", (req, res, next) => {
  const data = req.session.data;

  if (req.path === "/processing-page" && !data.processingFirstViewedAt) {
    data.processingFirstViewedAt = Date.now();
  }

  const elapsed = data.processingFirstViewedAt ? Date.now() - data.processingFirstViewedAt : 0;

  if (data.processingFirstViewedAt && !data.ethanCompleted && elapsed >= COMPLETE_AFTER_MS3) {
    if (completeTransfer(data, ETHAN_SNOW3, true)) {
      data.newTransfers = true;
    }
    data.ethanCompleted = true;
  }

   if (
    req.path === "/change-submitted" &&
    req.query.recordType === "transfer" &&
    (data.transfers || [])[Number(req.query.recordIndex)]?.serviceNowNumber === ETHAN_SNOW3
  ) {
    data.newTransfers = false;
  }

   res.locals.transferCompleteInMs =
    data.processingFirstViewedAt && !data.ethanCompleted
      ? Math.max(COMPLETE_AFTER_MS3 - elapsed, 1)
      : null;

  // Nav badge clears on reaching the processing page; the tab badge still shows on that first render
  if (req.path === "/processing-page") {
    res.locals.showTabBadge = data.newSubmissionBadge;
    data.newSubmissionBadge = false;
  }

  // The "New" status only clears when its View link is clicked
  if (req.path === "/change-submitted" && req.query.recordType === "processing") {
    const rec = (data.processingSubmissions || [])[Number(req.query.recordIndex)];
    if (rec) rec.isNew = false;
  }

  // The kit copies session data to res.locals before routes run
  res.locals.data.newTransfers = data.newTransfers;
  res.locals.data.newSubmissionBadge = data.newSubmissionBadge;

  next();
});

router.get("/admintoolMVP/change-submitted", (req, res, next) => {
  const { recordType, recordIndex } = req.query;
  const updated = formatDateTime(new Date(), "Europe/London");
  res.locals.lastUpdated = `${updated.date} at ${updated.time}`;
  const lists = { transfer: req.session.data.transfers, removal: req.session.data.removals, processing: req.session.data.processingSubmissions };
  const list = lists[recordType];

  if (list) {
    const record = list[Number(recordIndex)];
    if (!record) {
      return res.redirect("/admintoolMVP/processing-page");
    }

    
       res.locals.record = record;
    res.locals.recordType = recordType;
    res.locals.recordIndex = recordIndex;

    if (recordType === "processing") {
      // Stale nominationAction from a previous journey would otherwise override the record's own type
      res.locals.data.nominationAction = record.submissionType === "Transfer" ? "change" : "remove";
    }
  }


  next();
});
router.get("/admintoolMVP/spinner", (req, res, next) => {
  res.locals.logout = req.query.logout === "true";
  if (req.query.complete === CROYDON_SNOW) {
    res.locals.redirectTo = "/admintoolMVP/finish-transfer";
  }
  next();
});
router.get("/admintoolMVP/clear-processing", (req, res) => {
  const data = req.session.data;
  const seeded = require("./data/session-data-defaults").processingSubmissions;

  const fmt = (offsetMs) => {
    const d = new Date(Date.now() + offsetMs);
    return {
      date: d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/London" }),
      time: d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" }),
    };
  };
  const start = fmt(-5 * 60 * 1000);
  const end = fmt(10 * 60 * 1000);

  data.transfers = (data.transfers || []).filter((t) => !RESETTABLE_SNOWS3.includes(t.serviceNowNumber));
  data.processingSubmissions = (data.processingSubmissions || [])
    .filter((p) => !p.userCreated && !RESETTABLE_SNOWS3.includes(p.serviceNowNumber));

  // Reverse so the seeded order survives unshift
  for (const snow of [...RESETTABLE_SNOWS].reverse()) {
    data.processingSubmissions.unshift({
      ...seeded.find((p) => p.serviceNowNumber === snow),
      date: start.date,
      time: start.time,
      startedAt: `${start.date} at ${start.time}`,
      projectedEndAt: `${end.date} at ${end.time}`
    });
  }

  delete data.processingFirstViewedAt;
  delete data.ethanCompleted;
  delete data.newTransfers;
  delete data.newSubmissionBadge;
  clearAdminFormData2(req);
  res.redirect("/admintoolMVP/start-page");
});

const START_PAGE_ERRORS3 = {
  "empty-service-now":     { field: "ServiceNowNumber",    text: "Enter the ServiceNow number" },
  "empty-old-ods":         { field: "OldODSCode",          text: "Enter the current pharmacy code" },
  "empty-new-ods":         { field: "NewODSCode",          text: "Enter the new pharmacy code" },
  "empty-file":            { field: "file-transfer",       text: "Choose a file of NHS numbers" },
  "empty-service-now-rem": { field: "ServiceNowNumberRem", text: "Enter the ServiceNow number" },
  "empty-old-ods-rem":     { field: "OldODSCodeRem",       text: "Enter the pharmacy code" },
  "empty-file-rem":        { field: "file-remove",         text: "Choose a file of NHS numbers" }
};
const REMOVE_TAB_FIELDS3 = ["ServiceNowNumberRem", "OldODSCodeRem", "file-remove"];

router.get("/admintoolMVP/start-page", (req, res, next) => {
  // Supports ?error=a,b or ?error=a&error=b
  const codes = [].concat(req.query.error || []).flatMap((c) => String(c).split(","));
  const errors = {};
  for (const code of codes) {
    const e = START_PAGE_ERRORS[code];
    if (e) errors[e.field] = e.text;
  }
  res.locals.errors = errors;
  const errorList = Object.entries(errors).map(([field, text]) => ({ text, href: "#" + field }));
  res.locals.errorList = errorList;
  res.locals.transferErrorList = errorList.filter((e) => !REMOVE_TAB_FIELDS.includes(e.href.slice(1)));
  res.locals.removeErrorList = errorList.filter((e) => REMOVE_TAB_FIELDS.includes(e.href.slice(1)));
  res.locals.removeTabHasErrors = res.locals.removeErrorList.length > 0;
  next();
});

router.get("/admintoolV4/end-page", (req, res) => {
  const error = ["404", "500"].includes(req.query.error) ? req.query.error : null;
  res.render("admintoolMVP/end-page", { error });
});

router.get("/admintoolMVP/end-page", (req, res) => {
  const error = ["404", "500", "noAcc"].includes(req.query.error) ? req.query.error : null;
  res.render("admintoolMVP/end-page", { error });
});