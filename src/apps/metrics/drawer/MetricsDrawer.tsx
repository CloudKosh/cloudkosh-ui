import XNode from "@web-atoms/core/dist/core/XNode.js";
import { Drawer } from "@web-atoms/web-controls/dist/mobile-app/MobileApp.js";

import "./AppDrawer.global.css";
import MenuItem from "../../../core/controls/menu/MenuItem.js";
import AtomRepeater from "@web-atoms/web-controls/dist/basic/AtomRepeater.js";
import { Inject } from "@web-atoms/core/dist/di/Inject.js";
import MetricService from "../service/metrics/MetricService.js";
import Bind from "@web-atoms/core/dist/core/Bind.js";
import MetricsCommands from "../commands/MetricsCommands.js";
import NamespaceDropDown from "../../../core/controls/dropdowns/NamespaceDropDown.js";

export default class MetricsDrawer extends Drawer {

    @Inject
    private metricService: MetricService;

    private namespaceID: number = null;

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
                <NamespaceDropDown
                    value={Bind.twoWaysImmediate(() => this.namespaceID)}
                    />
                <AtomRepeater
                    items={Bind.oneWayAsync((c, e, cancelToken) => this.metricService.loadServers(this.namespaceID, cancelToken) )}
                    itemRenderer={(server) => <div
                        styler-display="grid"
                        styler-grid-template-columns="1fr auto"
                        styler-grid-template-rows="auto auto 1fr"
                        >
                        <label
                            styler-grid-column="1"
                            styler-grid-row="1 / span 2"
                            text={server.serverID}/>
                        <progress
                            styler-grid-column="2"
                            styler-grid-row="1"
                            styler-max-width="50px"
                            max="100" value={Bind.source(server, (x) => x.source.cpu)}/>
                        <progress
                            styler-grid-column="2"
                            styler-grid-row="2"
                            styler-max-width="50px"
                            max="100" value={Bind.source(server, (x) => x.source.memory)}/>
                        <div
                            styler-grid-column="1 / span 2"
                            styler-grid-row="3">
                            <AtomRepeater
                                items={server.folders}
                                itemRenderer={(f) => <div
                                    styler-padding-left="5px"
                                    >
                                    <label
                                        text={f.name}
                                        />
                                    <AtomRepeater items={f.containers}
                                        itemRenderer={(c) =>
                                        <a
                                            data-click-event="route"
                                            href={MetricsCommands.containerMetrics.displayRoute({ container: c.container, serverID: c.serverID })}
                                            styler-padding-left="5px"
                                            styler-display="grid"
                                            styler-grid-template-columns="1fr auto"
                                            styler-grid-template-rows="auto auto">
                                            <label
                                                styler-grid-column="1"
                                                styler-grid-row="1 / span 2"
                                                text={c.containerName}/>
                                            <progress
                                                styler-grid-column="2"
                                                styler-grid-row="1"
                                                styler-max-width="50px"
                                                max="100" value={Bind.source(c, (x) => x.source.cpu)}/>
                                            <progress
                                                styler-grid-column="2"
                                                styler-grid-row="2"
                                                styler-max-width="50px"
                                                max="100" value={Bind.source(c, (x) => x.source.memory)}/>
                                        </a>
                                    }
                                    />
                                </div>}
                                />
                        </div>
                    </div>}
                    />
            </section>
        </div>;
        
    }
}