import XNode from "@web-atoms/core/dist/core/XNode.js";
import { ContentPage } from "@web-atoms/web-controls/dist/mobile-app/MobileApp.js";
import { IContainerMetric, ILogItem, ServerCommand } from "../../../../model/model.js";
import LogItemNode from "./LogItemNode.js";
import MetricsCommands from "../../commands/MetricsCommands.js";
import LogRepeater from "../../../../core/controls/log-repeater/LogRepeater.js";

import "./ContainerLogsPage.local.css";
import WebEventSource from "../../../../core/WebEventSource.js";
import { Inject } from "@web-atoms/core/dist/di/Inject.js";
import MetricService from "../../service/metrics/MetricService.js";
import Bind from "@web-atoms/core/dist/core/Bind.js";
import Action from "@web-atoms/core/dist/view-model/Action.js";
import PopupService from "@web-atoms/core/dist/web/services/PopupService.js";
import EntityService from "../../../../core/EntityService.js";

export default class ContainerLogsPage extends ContentPage<{ metricGroupID, serverID, container }> {

    pre: HTMLPreElement;

    private items = [] as ILogItem[];

    @Inject
    private metricService: MetricService;

    @Inject
    private entityService: EntityService;

    private server: IContainerMetric;
    

    async init() {


        const { serverID, container, metricGroupID } = this.parameters;

        this.element.className = "container-logs-page";

        this.title = `${serverID}/${container} (${metricGroupID})`;

        this.server = this.metricService.get(serverID, container);

        this.titleRenderer = () => <div styler-display="inline-flex" styler-align-items="center" styler-gap="5px">
            <span text={`${serverID}/${container} (${metricGroupID})`}/>
            <a
                title="Close"
                data-click-event="route"
                href={MetricsCommands.metrics.displayRoute({ metricGroupID })}><i
                class="button fa fa-times"/>
                </a>

            <i
                class={ Bind.oneWay(() => /running/i.test(this.server.status) ? "button fa fa-pause" : "button fa fa-play")}
                title={ Bind.oneWay(() => /running/i.test(this.server.status) ? "Pause" : "Start")}
                data-click-event="toggle-play"
                styler-margin-left="auto"
                />
        </div>;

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

    @Action({
        onEvent: "toggle-play"
    })
    async togglePlay() {
        const isRunning = /running/i.test(this.server.status);
        const message = isRunning
            ? "You want to pause the container?"
            : "You want to start the container?";
        const r = await PopupService.confirm({
            message,
            title: "Are you sure?"
        });

        if(!r) {
            return;
        }

        const { serverID, container } = this.server;

        const cmd = ServerCommand.create({
            type: isRunning ? "stop-container" : "start-container",
            serverID,
            containerID,
            metricGroupID
        })

        await this.entityService.save({
            ... this.server,

        })
    }

}