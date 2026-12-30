import XNode from "@web-atoms/core/dist/core/XNode.js";
import { ContentPage } from "@web-atoms/web-controls/dist/mobile-app/MobileApp.js";
import { ILogItem } from "../../../../model/model.js";
import LogItemNode from "./LogItemNode.js";
import MetricsCommands from "../../commands/MetricsCommands.js";
import LogRepeater from "../../../../core/controls/log-repeater/LogRepeater.js";

import "./ContainerLogsPage.local.css";
import WebEventSource from "../../../../core/WebEventSource.js";

export default class ContainerLogsPage extends ContentPage<{ metricGroupID, serverID, container }> {

    pre: HTMLPreElement;

    private items = [] as ILogItem[];

    async init() {


        const { serverID, container, metricGroupID } = this.parameters;

        this.element.className = "container-logs-page";

        this.title = `${serverID}/${container} (${metricGroupID})`;

        this.titleRenderer = () => <div styler-display="inline-flex" styler-align-items="center" styler-gap="5px">
            <span text={`${serverID}/${container} (${metricGroupID})`}/>
            <a
                title="Close"
                data-click-event="route"
                href={MetricsCommands.metrics.displayRoute({ metricGroupID })}><i
                class="button fa fa-times"/>
                </a>

            <i
                class={ "button fa fa-play"}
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

}