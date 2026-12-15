const RECIPIENT_EMAIL = "belluser.rea@gmail.com";
const SERVICE_NAMES = {
  strategy: "Marketing Strategy",
  social: "Social Media Management",
  intelligence: "Statistics, Data Analysis & Business Intelligence",
  digital: "Digital Solutions",
};

function doPost(event) {
  const parameters = event && event.parameter ? event.parameter : {};
  const requestId = String(parameters.requestId || "");
  const business = cleanField(parameters.business, 120);
  const email = cleanField(parameters.email, 254);
  const category = cleanField(parameters.category, 120);
  const submittedServices = event && event.parameters && event.parameters.service !== undefined
    ? event.parameters.service
    : parameters.service;
  const serviceValues = Array.isArray(submittedServices)
    ? submittedServices
    : submittedServices
      ? [submittedServices]
      : [];
  const serviceIds = serviceValues.map((serviceId) => String(serviceId));
  const uniqueServiceIds = new Set(serviceIds);

  if (!/^[A-Za-z0-9-]{16,80}$/.test(requestId)) {
    return resultPage("", false);
  }
  if (parameters.contactCheck) {
    return resultPage(requestId, false);
  }
  if (
    !business
    || !category
    || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    || serviceIds.length === 0
    || serviceIds.length > 4
    || uniqueServiceIds.size !== serviceIds.length
    || serviceIds.some((serviceId) => !Object.prototype.hasOwnProperty.call(SERVICE_NAMES, serviceId))
  ) {
    return resultPage(requestId, false);
  }

  const body = [
    "A new inquiry was submitted through the Belluser website.",
    "",
    "Business: " + business,
    "Email: " + email,
    "Business category: " + category,
    "Services of interest: " + serviceIds.map((serviceId) => SERVICE_NAMES[serviceId]).join(", "),
  ].join("\n");

  try {
    MailApp.sendEmail({
      to: RECIPIENT_EMAIL,
      replyTo: email,
      name: "Belluser website",
      subject: "New inquiry from the Belluser website",
      body: body,
    });
  } catch (error) {
    console.error("Could not send website inquiry: " + error);
    return resultPage(requestId, false);
  }

  return resultPage(requestId, true);
}

function authorizeContactMailer() {
  MailApp.getRemainingDailyQuota();
}

function cleanField(value, maximumLength) {
  return String(value || "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .trim()
    .slice(0, maximumLength);
}

function resultPage(requestId, ok) {
  const message = JSON.stringify({
    type: "belluser-contact-result",
    requestId: requestId,
    ok: ok,
  }).replace(/</g, "\\u003c");
  const html = "<!doctype html><script>window.top.postMessage("
    + message
    + ', "*");</script>';
  return HtmlService.createHtmlOutput(html)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
