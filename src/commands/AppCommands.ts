import Command, { Commands } from "@web-atoms/core/dist/core/Command.js";

export default class AppCommands extends Commands {

    static openHome = Command.create({
        route: "/",
        routeOrder: 200,
        openPage: () => import("../pages/home/HomePage.js")
    });

    static accessTokens = Command.create({
        route: "/access-tokens",
        openPage: () => import("../pages/settings/access-tokens/AccessTokenListPage.js")
    })

    static buckets = Command.create({
        route: "/ns/{namespace}",
        routeOrder: 100,
        openPage: () => import("../pages/buckets/list/BucketList.js")
    });

    static bucketFiles = Command.create({
        route: "/ns/{namespace}/{bucket}",
        routeOrder: 10,
        openPage: () => import("../pages/files/list/BucketFileList.js")
    });

    static imports = Command.create({
        route: "/imports",
        openPage: () => import("../pages/imports/list/ImportListPage.js")
    })

    static metrics = Command.create({
        route: "/metrics",
        openPage: () => import("../pages/metrics/list/MetricsPage.js")
    })

    static namespaces = Command.create({
        route: "/namespaces",
        openPage: () => import("../pages/namespaces/list/NamespaceListPage.js")
    });
}