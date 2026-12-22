import Command, { Commands } from "@web-atoms/core/dist/core/Command.js";

export default class MetricsCommands extends Commands {

    static metrics = Command.create({
        route: "/metrics/{namespaceID?}",
        routeOrder: 10000,
        openPage: () => import("../pages/home/MetricsHomePage.js")
    })
    
    static containerMetrics = Command.create({
        route: "/metrics/{namespaceID}/{serverID}/{*container}",
        openPage: () => import("../pages/container/ContainerLogsPage.js")
    })
}