export const projects = [
  {
    slug: "dads-shop",
    name: "Dad’s Shop",
    status: "Concept",
    summary: "Can my dad book the next repair while he’s under a car?",
    idea: "What if a missed call at my dad’s shop could turn into a booking while he’s still under the car? This concept shows how a text exchange could collect the car details and find an open bay.",
    lesson:
      "A free hour on a calendar tells you very little about whether the right bay is open. The booking has to fit the shop.",
  },
  {
    slug: "vela",
    name: "Vela",
    status: "Prototype",
    summary: "A personal AI you can text, with a memory and a spending limit.",
    idea: "I want to give an assistant a task, tell it where to stop, and get a receipt. Vela explores how browser actions, memory, and spending permissions can work in one text thread.",
    lesson:
      "Permission belongs in the conversation. A person should be able to change a limit as easily as they set it.",
    note: "the-agency-layer",
  },
  {
    slug: "cascade",
    name: "Cascade",
    status: "Open source",
    summary: "One product idea becomes a launch plan, brief, and campaign.",
    idea: "When a launch plan changes, the creative brief and the product requirements can drift apart. Cascade carries the decisions from each step into the next.",
    lesson:
      "The audience you choose in the first line should still be recognizable in the final ad.",
    repo: "https://github.com/tonyagents/cascade",
  },
  {
    slug: "playbook",
    name: "Playbook",
    status: "In progress",
    summary: "One market idea, expressed three different ways.",
    idea: "A view on a stock can translate into a tokenized share, a perpetual contract, or a yes-or-no market. I’m exploring how to make the differences obvious before someone chooses.",
    lesson:
      "A deadline can change the meaning of a prediction. You can be right about the direction and early on the timing.",
    note: "thoughts-on-agents-jtbd-trading",
  },
  {
    slug: "call-your-clanker",
    name: "Call Your Clanker",
    status: "Open source",
    summary: "A read-only market briefing you can get over the phone.",
    idea: "A call is a different way to check a watchlist. Ask one question, hear a short answer, and ask a follow-up without opening a dashboard.",
    lesson:
      "Speech makes it obvious how much information a screen lets us skip. A voice answer needs a clear stopping point.",
    repo: "https://github.com/tonyagents/call-your-clanker",
  },
  {
    slug: "character-studio",
    name: "Character Studio",
    status: "Prototype",
    summary: "Direct an animated scene by changing its script.",
    idea: "I wanted to edit a scene the same way I edit code. The project takes a scene description, turns it into a script, and renders video with Three.js and Remotion.",
    lesson:
      "Keeping timing separate from the character makes it easy to try a new performance with the same cast.",
  },
  {
    slug: "ad-video-pipeline",
    name: "Ad Video Pipeline",
    status: "Prototype",
    summary: "Turn a product brief into variations of a video ad.",
    idea: "A small team should be able to try a new opening without assembling the whole ad again. This experiment breaks the video into interchangeable scenes.",
    lesson:
      "Changing just one part of a cut makes it much easier to tell what you prefer about it.",
  },
] as const;
export type Project = (typeof projects)[number];
