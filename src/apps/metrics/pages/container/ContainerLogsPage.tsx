import XNode from "@web-atoms/core/dist/core/XNode.js";
import { ContentPage } from "@web-atoms/web-controls/dist/mobile-app/MobileApp.js";
import { IContainerMetric, ILogItem } from "../../../../model/model.js";
import LogItemNode from "./LogItemNode.js";
import MetricsCommands from "../../commands/MetricsCommands.js";
import LogRepeater from "../../../../core/controls/log-repeater/LogRepeater.js";

import "./ContainerLogsPage.local.css";
import WebEventSource from "../../../../core/WebEventSource.js";
import { Inject } from "@web-atoms/core/dist/di/Inject.js";
import MetricService from "../../service/metrics/MetricService.js";
import InlinePopupButton, { MenuItem } from "@web-atoms/web-controls/dist/basic/PopupButton.js";
import PageNavigator from "@web-atoms/web-controls/dist/PageNavigator.js";
import AddCommandPage from "../commands/AddCommandPage.js";

export default class ContainerLogsPage extends ContentPage<{ metricGroupID, serverID, container, version }> {

    pre: HTMLPreElement;

    private items = [] as ILogItem[];

    @Inject
    private metricService: MetricService;

    private server: IContainerMetric;
    

    async init() {


        const { serverID, container, metricGroupID, version } = this.parameters;

        this.element.className = "container-logs-page";

        this.title = `${serverID}/${container} ${version ?? ""} (${metricGroupID})`;

        this.server = await this.metricService.get(serverID, container);

        this.titleRenderer = () => <div styler-display="inline-flex" styler-align-items="center" styler-gap="5px">
            <span text={`${serverID}/${container} (${metricGroupID})`}/>
            <a
                title="Close"
                data-click-event="route"
                href={MetricsCommands.metrics.displayRoute({ metricGroupID })}><i
                class="button fa fa-times"/>
                </a>
        </div>;

        this.actionRenderer = () => <InlinePopupButton
            anchor-top="parent-bottom"
            anchor-right="parent-right"
            data-layout="icon-button"
            icon="fa-solid fa-ellipsis-vertical"
            popup={() => <vertical-menu>
                { /running/i.test(this.server.status)
                    ? <MenuItem
                        eventClick={() => this.createContainerCommand("stop-container")}
                        label="Stop Container"
                        />
                    : <MenuItem
                        data-click-event="start-container"
                        label="Start Container"
                        />}
                <MenuItem
                    eventClick={() => this.createContainerCommand("restart-container")}
                    label="Restart Container"
                    />
            </vertical-menu>}
            />

        this.renderer = <div>
            <inverse-scroll>
                <LogRepeater
                    items={this.items}
                    itemRenderer={(x) => <LogItemNode item={x}/>}
                    styler-font-family="monospace"
                    />
            </inverse-scroll>
        </div>

        const url = new URL("/v1/api/servers/events/logs", location.href);
        url.searchParams.append("serverID", serverID);
        url.searchParams.append("container", container);
        url.searchParams.append("metricGroupID", metricGroupID);
        url.searchParams.append("watch", "true");

        this.registerDisposable(new WebEventSource(url, this.items));
    }

    async createContainerCommand(type: any) {
        const  { serverID, containerID, metricGroupID } = this.server;
        await PageNavigator.pushPageForResult(AddCommandPage, {
            type,
            serverID,
            metricGroupID,
            containerID
        });
    }

}