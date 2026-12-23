import DateTime from "@web-atoms/date-time/dist/DateTime.js";

const shortTime = new Intl.DateTimeFormat("en-GB", {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    fractionalSecondDigits: 3,
    hour12: false,
});

export const DateFormats = {

    timeShort(t: Date | DateTime | string | number) {
        return shortTime.format(DateTime.from(t as any).asJSDate)
    }

}