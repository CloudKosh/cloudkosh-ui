import PageNavigator from "@web-atoms/web-controls/dist/PageNavigator.js";
import BaseApp from "../../core/base/BaseApp.js";
import MetricsCommands from "./commands/MetricsCommands.js";
import MetricsDrawer from "./drawer/MetricsDrawer.js";
import LoginPage from "../../pages/user/LoginPage.js";
import MetricsHomePage from "./pages/home/MetricsHomePage.js";

import "@social-mail/web-components/dist/main.js";
import Pack from "@web-atoms/core/dist/Pack.js";

@Pack
export default class MetricsApp extends BaseApp {

    commands = MetricsCommands;
    appDrawer = MetricsDrawer;

    protected openLoginPage() {
        PageNavigator.openPage(LoginPage);
    }

    protected openDefaultPage() {
        PageNavigator.openPage(MetricsHomePage);
    }
    
}