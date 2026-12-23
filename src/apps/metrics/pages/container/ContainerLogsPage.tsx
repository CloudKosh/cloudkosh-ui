import XNode from "@web-atoms/core/dist/core/XNode.js";
import { Inject } from "@web-atoms/core/dist/di/Inject.js";
import { ContentPage } from "@web-atoms/web-controls/dist/mobile-app/MobileApp.js";
import EntityService from "../../../../core/EntityService.js";
import { ILogItem, LogItem } from "../../../../model/model.js";
import AtomRepeater from "@web-atoms/web-controls/dist/basic/AtomRepeater.js";
import Bind from "@web-atoms/core/dist/core/Bind.js";
import LogItemNode from "./LogItemNode.js";
import MetricsCommands from "../../commands/MetricsCommands.js";

export default class ContainerLogsPage extends ContentPage<{ metricGroupID, serverID, container }> {

    pre: HTMLPreElement;

    @Inject
    private entityService: EntityService;

    private lastID = 0;

    private items = [] as ILogItem[];
    
    private repeater: AtomRepeater;

    async init() {

        this.title = `${this.parameters.serverID}/${this.parameters.container} (${this.parameters.metricGroupID})`;

        this.titleRenderer = () => <div styler-display="inline-flex" styler-align-items="center" styler-gap="5px">
            <span text={`${this.parameters.serverID}/${this.parameters.container} (${this.parameters.metricGroupID})`}/>
            <a
                title="Close"
                data-click-event="route"
                href={MetricsCommands.metrics.displayRoute({ metricGroupID: this.parameters.metricGroupID })}><i
                class="fa fa-times"
                styler-border-radius="9999px"
                styler-background-color="white"
                styler-font-size="10px"
                styler-padding="5px"
                styler-aspect-ratio="1"
                styler-color="orangered"/>
                </a>
        </div>;

        this.renderer = <div>
            <div>
                <AtomRepeater
                    presenter={Bind.presenter((c) => this.repeater = c)}
                    items={this.items}
                    itemRenderer={(x) => <LogItemNode item={x}/>}
                    styler-font-family="monospace"
                    />
            </div>
        </div>

        this.pre = this.element.querySelector("pre");

        await this.loadItems();

    }

    async loadItems() {

        if(this.cancelToken?.cancelled) {
            return;
        }

        const { serverID, container, metricGroupID } = this.parameters;
        let q = this.entityService.query(LogItem);

        q = q.where({ serverID, container, metricGroupID }, (p) => (x) =>
            x.metricGroupID === p.metricGroupID
            && x.container === p.container
            && x.serverID === p.serverID);

        for(;;) {
            let { lastID } = this;


            let size = 500;
            const hideActivityIndicator = true;

            if(lastID) {
                q = q.where({ lastID }, (p) => (x) => x.logItemID > p.lastID);
            } else {
                size = 100;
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

            this.items.addAll(items.items);
            setTimeout(() => {
                this.repeater.elementForItem(last)?.scrollIntoView();
            }, 10);

            if(!more) {
                break;
            }
        }


        setTimeout(() => this.loadItems().catch(console.error), 5000);
    }

}