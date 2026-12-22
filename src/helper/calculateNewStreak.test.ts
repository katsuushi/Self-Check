import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { calculateNewStreak } from "./calculateNewStreak";
import type { HabitOptions } from "@/types";

vi.mock("@/db/client", () => ({
    db: {},
    HabitTx: {},
}));

const NOW = new Date(2026, 10, 5, 12, 0, 0);
const CREATED_AT = "2026-11-01";

const makeOptions = (overrides: Partial<HabitOptions> = {}): HabitOptions => ({
    type: "yesNo",
    targetGoal: 0,
    frequencyType: "everyday",
    everyXDaysValue: 0,
    logDays: [],
    streakCalculationType: "phantom",
    overviewStatVisibility: {
        streak: true,
        bestStreak: true,
        total: true,
        createdAt: true,
    },
    primaryStats: ["streak"],
    ...overrides,
});

describe("calculateNewStreak", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(NOW);
        vi.spyOn(console, "log").mockImplementation(() => { });
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it("returns zero for an empty history", () => {
        expect(calculateNewStreak({}, makeOptions(), new Date(CREATED_AT), NOW)).toEqual({
            newStreak: 0,
            newBestStreak: 0,
        });
    });

    it("counts consecutive completed days ending today", () => {
        const history = {
            "2026-11-04": true,
            "2026-11-05": true,
        };

        expect(calculateNewStreak(history, makeOptions(), new Date(CREATED_AT), NOW)).toEqual({
            newStreak: 2,
            newBestStreak: 2,
        });
    });

    it("counts the run ending yesterday when today is not marked", () => {
        const history = {
            "2026-11-03": true,
            "2026-11-04": true,
        };

        expect(calculateNewStreak(history, makeOptions(), new Date(CREATED_AT), NOW)).toEqual({
            newStreak: 2,
            newBestStreak: 2,
        });
    });

    it("resets the current streak after a missing day", () => {
        const history = {
            "2026-11-03": true,
            "2026-11-05": true,
        };

        expect(calculateNewStreak(history, makeOptions(), new Date(CREATED_AT), NOW)).toEqual({
            newStreak: 1,
            newBestStreak: 1,
        });
    });

    it("keeps the best streak from an earlier run", () => {
        const history = {
            "2026-11-01": true,
            "2026-11-02": true,
            "2026-11-03": true,
            "2026-11-05": true,
        };

        expect(calculateNewStreak(history, makeOptions(), new Date(CREATED_AT), NOW)).toEqual({
            newStreak: 1,
            newBestStreak: 3,
        });
    });

    it("returns a zero current streak when recent days are missing", () => {
        const history = {
            "2026-11-01": true,
            "2026-11-02": true,
        };

        expect(calculateNewStreak(history, makeOptions(), new Date(CREATED_AT), NOW)).toEqual({
            newStreak: 0,
            newBestStreak: 2,
        });
    });

    it("does not break a yes/no streak on a skipped day", () => {
        const history = {
            "2026-11-03": true,
            "2026-11-04": false,
            "2026-11-05": true,
        };

        expect(calculateNewStreak(history, makeOptions(), new Date(CREATED_AT), NOW)).toEqual({
            newStreak: 2,
            newBestStreak: 2,
        });
    });

    it("does not reset streak for unlogged weekend days for specific-day habits", () => {
        // 2026-10-31 (Saturday) and 2026-11-01 (Sunday) are intentionally unlogged.
        const history = {
            "2026-10-28": true,
            "2026-10-29": true,
            "2026-10-30": true,
            "2026-11-02": true,
            "2026-11-03": true,
            "2026-11-04": true,
            "2026-11-05": true,
        };

        expect(calculateNewStreak(
            history,
            makeOptions({ frequencyType: "specificDays", logDays: [1, 2, 3, 4, 5] }),
            new Date(CREATED_AT),
            NOW
        )
        ).toEqual({
            newStreak: 9,
            newBestStreak: 9,
        });
    });

    it("excludes rest days from specific-day streaks when only marked days count", () => {
        const history = {
            "2026-10-28": true,
            "2026-10-29": true,
            "2026-10-30": true,
            "2026-11-02": true,
            "2026-11-03": true,
            "2026-11-04": true,
            "2026-11-05": true,
        };

        expect(calculateNewStreak(
            history,
            makeOptions({
                frequencyType: "specificDays",
                logDays: [1, 2, 3, 4, 5],
                streakCalculationType: "onlyMarked",
            }),
            new Date(CREATED_AT),
            NOW
        )).toEqual({
            newStreak: 7,
            newBestStreak: 7,
        });
    });

    it("keeps the best specific-day streak based only on marked days", () => {
        const history = {
            "2026-10-26": true,
            "2026-10-27": true,
            "2026-10-28": true,
            "2026-10-29": true,
            "2026-10-30": true,
            "2026-11-03": true,
            "2026-11-04": true,
            "2026-11-05": true,
        };

        expect(calculateNewStreak(
            history,
            makeOptions({
                frequencyType: "specificDays",
                logDays: [1, 2, 3, 4, 5],
                streakCalculationType: "onlyMarked",
            }),
            new Date(CREATED_AT),
            NOW
        )).toEqual({
            newStreak: 3,
            newBestStreak: 5,
        });
    });

    describe("everyXDays", () => {
        const everyTwoDays = makeOptions({
            frequencyType: "everyXDays",
            everyXDaysValue: 2,
        });

        it("keeps the streak on the expected day before it is marked", () => {
            const history = {
                "2026-11-02": true,
            };

            expect(
                calculateNewStreak(
                    history,
                    everyTwoDays,
                    new Date(CREATED_AT),
                    new Date(2026, 10, 4, 12)
                )
            ).toEqual({
                newStreak: 2,
                newBestStreak: 2,
            });
        });

        it("resets the current streak when the expected day is missed", () => {
            const history = {
                "2026-11-02": true,
            };

            expect(
                calculateNewStreak(
                    history,
                    everyTwoDays,
                    new Date(CREATED_AT),
                    new Date(2026, 10, 5, 12)
                )
            ).toEqual({
                newStreak: 1, // Because 02 marked, 03 rest, 04 ending run, and 05 is rest day so +1
                newBestStreak: 2,
            });
        });

        it("counts rest days toward the streak", () => {
            const history = {
                "2026-11-02": true,
                "2026-11-04": true,
            };

            expect(
                calculateNewStreak(
                    history,
                    everyTwoDays,
                    new Date(CREATED_AT),
                    new Date(2026, 10, 4, 12)
                )
            ).toEqual({
                newStreak: 3,
                newBestStreak: 3,
            });
        });

        it("excludes rest days from every-X-days streaks when only marked days count", () => {
            const history = {
                "2026-11-02": true,
                "2026-11-04": true,
            };

            expect(
                calculateNewStreak(
                    history,
                    makeOptions({
                        frequencyType: "everyXDays",
                        everyXDaysValue: 2,
                        streakCalculationType: "onlyMarked",
                    }),
                    new Date(CREATED_AT),
                    new Date(2026, 10, 4, 12)
                )
            ).toEqual({
                newStreak: 2,
                newBestStreak: 2,
            });
        });

        it("keeps the best every-X-days streak based only on marked days", () => {
            const history = {
                "2026-10-26": true,
                "2026-10-28": true,
                "2026-10-30": true,
                "2026-11-03": true,
                "2026-11-05": true,
            };

            expect(
                calculateNewStreak(
                    history,
                    makeOptions({
                        frequencyType: "everyXDays",
                        everyXDaysValue: 2,
                        streakCalculationType: "onlyMarked",
                    }),
                    new Date(CREATED_AT),
                    new Date(2026, 10, 5, 12)
                )
            ).toEqual({
                newStreak: 2,
                newBestStreak: 3,
            });
        });

        it("moves the next expected day when an extra day is marked", () => {
            const history = {
                "2026-11-02": true,
                "2026-11-03": true,
                "2026-11-05": true,
            };

            expect(
                calculateNewStreak(
                    history,
                    everyTwoDays,
                    new Date(CREATED_AT),
                    new Date(2026, 10, 5, 12)
                )
            ).toEqual({
                newStreak: 4,
                newBestStreak: 4,
            });
        });

        it("uses everyXDaysValue to advance the schedule", () => {
            const history = {
                "2026-11-02": true,
                "2026-11-05": true,
            };

            expect(
                calculateNewStreak(
                    history,
                    makeOptions({
                        frequencyType: "everyXDays",
                        everyXDaysValue: 3,
                    }),
                    new Date(CREATED_AT),
                    new Date(2026, 10, 5, 12)
                )
            ).toEqual({
                newStreak: 4,
                newBestStreak: 4,
            });
        });

        it("treats everyXDaysValue of 1 like daily logging", () => {
            const history = {
                "2026-11-02": true,
                "2026-11-03": true,
            };

            expect(
                calculateNewStreak(
                    history,
                    makeOptions({
                        frequencyType: "everyXDays",
                        everyXDaysValue: 1,
                    }),
                    new Date(CREATED_AT),
                    new Date(2026, 10, 3, 12)
                )
            ).toEqual({
                newStreak: 2,
                newBestStreak: 2,
            });
        });

        it("does not count today's rest day while the day is still in progress", () => {
            const history = {
                "2026-11-02": true,
            };

            expect(
                calculateNewStreak(
                    history,
                    everyTwoDays,
                    new Date(CREATED_AT),
                    new Date(2026, 10, 3, 12)
                )
            ).toEqual({
                newStreak: 2,
                newBestStreak: 2,
            });
        });

        it("treats the old expected day as a rest day after an extra mark", () => {
            const history = {
                "2026-11-02": true,
                "2026-11-03": true,
            };

            expect(
                calculateNewStreak(
                    history,
                    everyTwoDays,
                    new Date(CREATED_AT),
                    new Date(2026, 10, 4, 12)
                )
            ).toEqual({
                newStreak: 3,
                newBestStreak: 3,
            });
        });

        it("keeps shifting the schedule after multiple extra marks", () => {
            const history = {
                "2026-11-02": true,
                "2026-11-03": true,
                "2026-11-04": true,
                "2026-11-06": true,
            };

            expect(
                calculateNewStreak(
                    history,
                    everyTwoDays,
                    new Date(CREATED_AT),
                    new Date(2026, 10, 6, 12)
                )
            ).toEqual({
                newStreak: 5,
                newBestStreak: 5,
            });
        });

        it("counts measurable every-X-days logs that meet the target", () => {
            const history = {
                "2026-11-02": 5,
                "2026-11-04": 5,
            };

            expect(
                calculateNewStreak(
                    history,
                    makeOptions({
                        type: "measurable",
                        targetGoal: 5,
                        frequencyType: "everyXDays",
                        everyXDaysValue: 2,
                    }),
                    new Date(CREATED_AT),
                    new Date(2026, 10, 4, 12)
                )
            ).toEqual({
                newStreak: 3,
                newBestStreak: 3,
            });
        });
    });

    it("counts measurable values that meet the target", () => {
        const history = {
            "2026-11-03": 7,
            "2026-11-04": 5,
            "2026-11-05": 6,
        };

        expect(
            calculateNewStreak(
                history,
                makeOptions({ type: "measurable", targetGoal: 5 }),
                new Date(CREATED_AT),
                NOW
            )
        ).toEqual({
            newStreak: 3,
            newBestStreak: 3,
        });
    });

    it("breaks a measurable streak when a value is below target", () => {
        const history = {
            "2026-11-03": 5,
            "2026-11-04": 3,
            "2026-11-05": 5,
        };

        expect(
            calculateNewStreak(
                history,
                makeOptions({ type: "measurable", targetGoal: 5 }),
                new Date(CREATED_AT),
                NOW
            )
        ).toEqual({
            newStreak: 1,
            newBestStreak: 1,
        });
    });

    it("handles createdAt being today", () => {
        expect(
            calculateNewStreak(
                { "2026-11-05": true },
                makeOptions(),
                new Date("2026-11-05"),
                NOW
            )
        ).toEqual({
            newStreak: 1,
            newBestStreak: 1,
        });
    });

    it("returns zero when createdAt is today and the day is unmarked", () => {
        expect(
            calculateNewStreak(
                {},
                makeOptions(),
                new Date("2026-11-05"),
                NOW
            )
        ).toEqual({
            newStreak: 0,
            newBestStreak: 0,
        });
    });

    it("includes history before createdAt", () => {
        const history = {
            "2026-11-03": true,
            "2026-11-04": true,
            "2026-11-05": true,
        };

        expect(
            calculateNewStreak(
                history,
                makeOptions(),
                new Date("2026-11-04"),
                NOW
            )
        ).toEqual({
            newStreak: 3,
            newBestStreak: 3,
        });
    });

    it("accepts a full ISO timestamp for createdAt", () => {
        expect(
            calculateNewStreak(
                { "2026-11-05": true },
                makeOptions(),
                new Date("2026-11-01T12:00:00.000Z"),
                NOW
            )
        ).toEqual({
            newStreak: 1,
            newBestStreak: 1,
        });
    });
});
