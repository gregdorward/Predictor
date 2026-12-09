const { normalizeTrack, analyzeFixtures } = require("./managerBounceLogic.cjs");

const DAY = 86400;

function match(id, coachId, day, points = 1) {
  return {
    matchId: id,
    coachId,
    date: day * DAY,
    gameWeek: id,
    homeAway: id % 2 === 0 ? "home" : "away",
    opponent: "Opponent",
    points,
    goalsFor: 1,
    goalsAgainst: 1,
    xg: 1.1,
  };
}

describe("manager bounce rules", () => {
  test("drops an A to B to A flip back to the original coach", () => {
    const rows = [
      match(1, 40125, 1, 1),
      match(2, 40125, 10, 1),
      match(3, 40025, 20, 3),
      match(4, 40125, 33, 0),
      match(5, 40125, 40, 1),
    ];
    const result = normalizeTrack(rows, { teamName: "Viking", slug: "eliteserien" });

    expect(result.flipFlops).toHaveLength(1);
    expect(result.flipFlops[0]).toMatchObject({
      reason: "flip_flop_ABA",
      coachA: 40125,
      coachB: 40025,
    });
    expect(result.events).toHaveLength(0);
    expect(result.rawChanges).toHaveLength(2);
  });

  test("treats a stint under 14 days as a caretaker and counts the next coach", () => {
    const rows = [
      match(1, 1685, 1, 0),
      match(2, 1685, 8, 0),
      match(3, 1685, 15, 1),
      match(4, 49798, 100, 0),
      match(5, 1113, 108, 1),
      match(6, 1113, 120, 3),
      match(7, 1113, 130, 3),
    ];
    const result = normalizeTrack(rows, { teamName: "Corinthians", slug: "brazil-serie-a" });

    expect(result.caretakers).toHaveLength(1);
    expect(result.caretakers[0]).toMatchObject({
      reason: "caretaker_collapsed",
      caretakerCoachId: 49798,
      outgoingCoachId: 1685,
      incomingCoachId: 1113,
    });
    expect(result.events).toHaveLength(1);
    expect(result.events[0]).toMatchObject({
      outgoingCoachId: 1685,
      incomingCoachId: 1113,
      caretakerCollapsed: true,
      caretakerCoachId: "49798",
    });
    expect(result.events[0].changeUnix).toBe(108 * DAY);
  });

  test("keeps two changes when each new coach stays at least 14 days", () => {
    const rows = [
      match(1, 1, 1, 0),
      match(2, 1, 10, 0),
      match(3, 2, 30, 3),
      match(4, 2, 50, 3),
      match(5, 3, 80, 1),
      match(6, 3, 100, 1),
    ];
    const result = normalizeTrack(rows, { teamName: "Stable", slug: "premier-league" });

    expect(result.caretakers).toHaveLength(0);
    expect(result.flipFlops).toHaveLength(0);
    expect(result.events.map((event) => [event.outgoingCoachId, event.incomingCoachId])).toEqual([
      [1, 2],
      [2, 3],
    ]);
    expect(result.events.every((event) => event.caretakerCollapsed === false)).toBe(true);
  });

  test("collapses a chain of two short appointments into one change", () => {
    const rows = [
      match(1, 10, 1, 0),
      match(2, 11, 20, 1),
      match(3, 12, 28, 1),
      match(4, 13, 36, 3),
    ];
    const result = normalizeTrack(rows);

    expect(result.caretakers).toHaveLength(2);
    expect(result.events).toHaveLength(1);
    expect(result.events[0]).toMatchObject({
      outgoingCoachId: 10,
      incomingCoachId: 13,
      caretakerCollapsed: true,
    });
  });

  test("counts a domestic coach change and ignores cups", () => {
    const base = {
      status: "complete",
      season: "2026/2027",
      homeGoalCount: 1,
      awayGoalCount: 0,
      team_a_xg: 1.2,
      team_b_xg: 0.4,
      game_week: 1,
      coach_b_ID: 9,
      awayID: 2,
      away_name: "Away",
      home_name: "Home",
    };
    const fixtures = [
      { ...base, id: 1, competition_id: 17146, date_unix: 10 * DAY, homeID: 1, coach_a_ID: 100 },
      { ...base, id: 2, competition_id: 17146, date_unix: 40 * DAY, homeID: 1, coach_a_ID: 200, game_week: 2 },
      { ...base, id: 3, competition_id: 17146, date_unix: 50 * DAY, homeID: 1, coach_a_ID: 200, game_week: 3 },
      { ...base, id: 4, competition_id: 17146, date_unix: 60 * DAY, homeID: 1, coach_a_ID: 200, game_week: 4 },
      { ...base, id: 5, competition_id: 17128, date_unix: 70 * DAY, homeID: 1, coach_a_ID: 300, game_week: 1 },
    ];
    const summary = analyzeFixtures(fixtures);

    expect(summary.outOfScope).toBe(1);
    expect(summary.effectiveChangeEvents).toBe(1);
    expect(summary.effectiveRows[0]).toMatchObject({
      teamName: "Home",
      slug: "premier-league",
      outgoingCoachId: 100,
      incomingCoachId: 200,
    });
    expect(summary.gate.pass).toBe(false);
  });
});
