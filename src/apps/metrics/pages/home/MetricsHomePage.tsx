import { Inject } from "@web-atoms/core/dist/di/Inject.js";
import AtomRepeater from "@web-atoms/web-controls/dist/basic/AtomRepeater.js";
import { ContentPage } from "@web-atoms/web-controls/dist/mobile-app/MobileApp.js";
import EntityService from "../../../../core/EntityService.js";
import { ILogItem, LogItem } from "../../../../model/model.js";
import Bind from "@web-atoms/core/dist/core/Bind.js";
import XNode from "@web-atoms/core/dist/core/XNode.js";
import LogItemNode from "../container/LogItemNode.js";
import MetricsCommands from "../../commands/MetricsCommands.js";

import "./MetricsHomePage.local.css";

type ILogInfo = {
    header: ILogItem;
    item?: never;
} | {
    header?: never;
    item: ILogItem;
}

export default class MetricsHomePage extends ContentPage {

    @Inject
    private entityService: EntityService;

    private lastID = 0;

    private items = [] as ILogInfo[];
    
    private repeater: AtomRepeater;

    private lastItem: ILogItem;
    

    async init() {

        this.element.className = "metrics-home-page";

        this.renderer = <div>
            <div>
                <AtomRepeater
                    class="log-items"
                    presenter={Bind.presenter((c) => this.repeater = c)}
                    items={this.items}
                    itemRenderer={(x) => x.header
                        ? <header>
                            <a
                                data-click-event="route"
                                href={MetricsCommands.containerMetrics.displayRoute(x.header)}>{x.header.serverID}/{x.header.container}</a>
                        </header>
                        : <LogItemNode item={x.item}/>}
                    styler-font-family="monospace"
                    />
            </div>
        </div>

        await this.loadItems();
        
    }

    async loadItems() {

        if(this.cancelToken?.cancelled) {
            return;
        }

        let q = this.entityService.query(LogItem);

        for(;;) {
            let { lastID } = this;


            let size = 500;
            const hideActivityIndicator = true;

            if(lastID) {
                q = q.where({ lastID }, (p) => (x) => x.logItemID > p.lastID);
            } else {
                size = 200;
            }
            
            const items = lastID
                ? await q.orderBy((x) => x.logItemID).toPage({ size, hideActivityIndicator })
                : await q.orderByDescending((x) => x.logItemID).toPage({ size, hideActivityIndicator });

            if(!lastID) {
                items.items = items.items.reverse();
            }

            let more = items.more && lastID;

            if(!items.items?.length) {
                break;
            }

            const last = items.items.at(-1);
            this.lastID = lastID = last.logItemID;

            this.addAll(items.items);

            if(!more) {
                break;
            }
        }


        setTimeout(() => this.loadItems().catch(console.error), 5000);
    }

    addAll(items: ILogItem[]) {

        let { lastItem } = this;

        let last = void 0;

        for(const item of items) {

            if(lastItem) {
                if(lastItem.serverID !== item.serverID
                    || lastItem.containerID !== item.containerID
                    || lastItem.metricGroupID !== item.metricGroupID
                ) {
                    lastItem = null;
                }
            }

            if(!lastItem) {
                this.lastItem = lastItem = item;
                this.items.add({ header: item });
            }

            this.items.add(last = { item });
        }

        if(!last) {
            return;
        }
        setTimeout(() => {
            this.repeater.elementForItem(last)?.scrollIntoView();
        }, 10);

    }
}