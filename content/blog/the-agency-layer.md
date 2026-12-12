---
title: "The Agency Layer"
date: "2026-09-03"
excerpt: "A $485 flight can be a terrible way to get to a meeting. Nine decisions stand between a text message and a trip that works."
tags: ["ai", "agents", "software"]
---

Suppose I text an assistant while I’m in Oakland.

**Get me to my meeting in New York on Tuesday. You can spend up to $500 on the flight.**

The assistant finds a ticket for $485. The flight lands at Newark at 9:10 a.m. My meeting starts in Manhattan at ten.

If you’re building the model, this is a planning problem. If you’re the person who sold me the ticket, it’s a customer support problem. If you’re me, you’ve just paid $485 to miss a meeting.

I use “the agency layer” to describe everything a product has to get right between understanding that text and taking responsibility for the outcome. I count nine parts. You can see all of them on one trip.

## 1. Context

The meeting is on my calendar. The office address is in an email. My preference for flying out of Oakland is somewhere in a conversation we had last month. Each piece changes which ticket makes sense.

Context has an expiration date. If the customer moves the meeting to Brooklyn, I want that fact to outrank everything the assistant remembered yesterday.

## 2. Intent

The words “get me to my meeting” give the software a better objective than “find a flight under $500.” I’m buying an arrival time at an office. I’d expect a good assistant to count the trip from the airport and tell me if I need to leave the night before.

If an overnight stay is the only way to make the meeting, we’ve discovered a new decision. I never gave the assistant a hotel budget.

## 3. Identity

The assistant needs to know who is flying. The name I use at work and the one on a travel document can differ. A ticket can be perfectly priced and completely useless because the wrong name is printed on it.

## 4. Credentials

The assistant might need access to my calendar, a loyalty account and a way to pay. Those are separate privileges. A travel search should still work if I disconnect my payment method.

## 5. Permission

I find a $510 ticket that gets me there on time. Should the assistant spend the extra ten bucks?

I’d be annoyed if it did. I’d be even more annoyed if it silently discarded the flight and bought the $485 ticket. Show me the exception. Tell me what the ten dollars buys. Give me a way to approve it once.

## 6. Execution

I approve the ticket. The booking page times out. Now the product has to work out whether the airline received my order before it tries again.

A second confirmation email is a lousy way to discover that the first purchase went through.

## 7. Capital

Which account pays? If I have a credit with the airline, can the assistant use it? What if it expires next month? The $510 ticket might be the cheapest option in cash and the worst use of a credit I was saving for another trip.

This is where my experience building financial software colors my view of agents. Finding the option and moving value to secure it are both part of the same customer promise.

## 8. Proof

I want a confirmation number, a cost breakdown and a sentence about the exception. “You approved the extra $10 for this flight. Your usual limit is still $500.”

I built a small version of that decision into Vela. Try approving the coffee once. Watch what happens on the second order.

## 9. Continuity

At 6 a.m. the airline cancels the flight.

That’s the moment I’d use to evaluate the product. Does the assistant notice? Can it tell me what happens to the original payment? Is it still allowed to book a replacement? Does it understand when the meeting has passed and it should stop looking?

A travel company has to decide how long it owns the problem. An agent company has to decide that too. I suspect the companies that get this right will be the ones willing to answer a very old question in very plain language.

**If this goes sideways, who’s going to get me there?**
