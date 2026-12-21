import Command, { Commands } from "@web-atoms/core/dist/core/Command.js";

export default class MetricsCommands extends Commands {

    static metrics = Command.create({
        route: "/metrics/",
        routeOrder: 10000,
        openPage: () => import("../pages/home/MetricsHomePage.js")
    })
    
    static containerMetrics = Command.create({
        route: "/metrics/{serverID}/{*container}",
        openPage: () => import("../pages/container/ContainerLogsPage.js")
    })
}