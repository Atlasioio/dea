// Brand details shown on the launching-soon page and footer. Leave a social
// link empty to hide it.
export const SITE = {
  contactEmail: "hello@dea.example",
  launchLine: "The Origins collection · Opening soon",
  // Launch moment for the countdown on /soon. Placeholder date: change both
  // values together when the real date is set.
  launchAt: "2027-03-08T10:00:00+01:00",
  launchLabel: "8 March 2027",
  // Where "Reserve my ring" on /soon leads. For now it opens the shop's home
  // page. If you turn on PRELAUNCH (which sends "/" to /soon), point this at
  // "/origins" instead so it doesn't loop back.
  reserveHref: "/",
  social: {
    instagram: "",
    tiktok: "",
    pinterest: "",
  },
};
