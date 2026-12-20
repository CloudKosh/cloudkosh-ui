import XNode from "@web-atoms/core/dist/core/XNode.js";
import { Drawer } from "@web-atoms/web-controls/dist/mobile-app/MobileApp.js";

import "./AppDrawer.global.css";
import MenuItem from "../../../core/controls/menu/MenuItem.js";
import AtomRepeater from "@web-atoms/web-controls/dist/basic/AtomRepeater.js";
import { Inject } from "@web-atoms/core/dist/di/Inject.js";
import MetricService from "../service/metrics/MetricService.js";
import Bind from "@web-atoms/core/dist/core/Bind.js";

export default class MetricsDrawer extends Drawer {

    @Inject
    private metricService: MetricService;

    constructor(app, e = document.createElement("drawer-menu")) {
        super(app, e);
    }

    async init() {

        this.renderer = <div>
            <header>CloudKosh Metrics</header>
            <section>
                <MenuItem
                    label="Home"
                    />
                <AtomRepeater
                    items={this.metricService.servers}
                    itemRenderer={(server) => <div>
                        <label text={server.serverHost}/>
                        <progress max="100" value={Bind.source(server, (x) => x.source.cpu)}/>
                        <progress max="100" value={Bind.source(server, (x) => x.source.memory)}/>
                        <div
                            styler-padding-left="5px">
                            <AtomRepeater
                                items={server.containers}
                                itemRenderer={(c) => <div>
                                    <label
                                        text={c.container}
                                        />
                                    <progress max="100" value={Bind.source(c, (x) => x.source.cpu)}/>
                                    <progress max="100" value={Bind.source(c, (x) => x.source.memory)}/>
                                </div>}
                                />
                        </div>
                    </div>}
                    />
            </section>
        </div>;
        
    }
}