import XNode from "@web-atoms/core/dist/core/XNode.js";
import { Drawer } from "@web-atoms/web-controls/dist/mobile-app/MobileApp.js";

import MenuItem from "../../../core/controls/menu/MenuItem.js";
import AtomRepeater from "@web-atoms/web-controls/dist/basic/AtomRepeater.js";
import { Inject } from "@web-atoms/core/dist/di/Inject.js";
import MetricService from "../service/metrics/MetricService.js";
import Bind from "@web-atoms/core/dist/core/Bind.js";
import MetricsCommands from "../commands/MetricsCommands.js";

import "./MetricsDrawer.global.css";
import { IServerMetric } from "../../../model/model.js";
export default class MetricsDrawer extends Drawer {

    @Inject
    private metricService: MetricService;

    private metricGroupID: number = null;

    private repeater: AtomRepeater;

    constructor(app, e = document.createElement("drawer-menu")) {
        super(app, e);
    }

    async init() {

        this.renderer = <div styler-padding="5px">
            <header>CloudKosh Metrics</header>
            <section>
                <MenuItem
                    label="Home"
                    />
                {/* <NamespaceDropDown
                    value={Bind.twoWaysImmediate(() => this.namespaceID)}
                    /> */}
                <input
                    type="search"
                    event-input={(e: InputEvent) => this.filter(e.target as HTMLInputElement)} />
                <AtomRepeater
                    class="servers"
                    presenter={Bind.presenter((c) => this.repeater = c)}
                    items={Bind.oneWayAsync((c, e, cancelToken) =>
                        this.metricService.loadServers(this.metricGroupID, cancelToken) )}
                    itemRenderer={(server: IServerMetric) => <details open={true}>
                        <summary>
                            <server-item>
                                <b text={Bind.source(server, (x) => x.source.status === "running" ? "🟢" : "🔴")}/>
                                <label
                                    text={server.serverID}/>
                                <progress
                                    class="cpu"
                                    max="100" value={Bind.source(server, (x) => x.source.cpu)}/>
                                <progress
                                    class="memory"
                                    max="100" value={Bind.source(server, (x) => x.source.memory)}/>
                            </server-item>
                        </summary>
                        <AtomRepeater
                            items={server.folders}
                            itemRenderer={(f) => <details open={true}>
                                <summary
                                    text={f.name}
                                    />
                                <AtomRepeater items={f.containers}
                                    itemRenderer={(c) =>
                                        <container-item>
                                        <b text={Bind.source(c, (x) => x.source.status === "running" ? "🟢" : "🔴")}/>
                                        <a
                                            data-click-event="route"
                                            href={MetricsCommands.containerMetrics.displayRoute(c)}>
                                            {c.containerName}
                                        </a>
                                        <progress
                                            class="cpu"
                                            max="100" value={Bind.source(c, (x) => x.source.cpu)}/>
                                        <progress
                                            class="memory"
                                            max="100" value={Bind.source(c, (x) => x.source.memory)}/>
                                    </container-item>
                                }
                                />
                            </details>}
                        />
                    </details>}
                    />
            </section>
        </div>;
        
    }

    filter(e: HTMLInputElement) {
        if(!e.value) {
            this.repeater.element.removeAttribute("search-filter");
            return;
        }

        const s = e.value.toLowerCase();

        for(const node of this.repeater.element.querySelectorAll("a,summary,label")) {
            if(node.textContent.toLowerCase().includes(s)) {
                node.setAttribute("search-filter", "show");
            } else {
                node.removeAttribute("search-filter");
            }
        }

        this.repeater.element.setAttribute("search-filter", "yes");

    }
}