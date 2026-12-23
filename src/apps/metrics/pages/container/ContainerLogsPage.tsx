import XNode from "@web-atoms/core/dist/core/XNode.js";
import { Inject } from "@web-atoms/core/dist/di/Inject.js";
import { ContentPage } from "@web-atoms/web-controls/dist/mobile-app/MobileApp.js";
import EntityService from "../../../../core/EntityService.js";
import { ILogItem, LogItem } from "../../../../model/model.js";
import AtomRepeater from "@web-atoms/web-controls/dist/basic/AtomRepeater.js";
import DateTime from "@web-atoms/date-time/dist/DateTime.js";
import Terminal from "../../../../core/terminal/Terminal.js";
import Bind from "@web-atoms/core/dist/core/Bind.js";
import LogNode from "./LogNode.js";
import { DateFormats } from "../../../../core/DateFormats.js";

export default class ContainerLogsPage extends ContentPage<{ metricGroupID, serverID, container }> {

    pre: HTMLPreElement;

    @Inject
    private entityService: EntityService;

    private lastID = 0;

    private items = [] as ILogItem[];
    
    private repeater: AtomRepeater;

    async init() {

        this.title = `${this.parameters.serverID}/${this.parameters.container} (${this.parameters.metricGroupID})`;

        this.renderer = <div>
            <div>
                <AtomRepeater
                    presenter={Bind.presenter((c) => this.repeater = c)}
                    items={this.items}
                    itemRenderer={(x) => this.logItemRenderer(x)}
                    styler-font-family="monospace"
                    />
            </div>
        </div>

        this.pre = this.element.querySelector("pre");

        await this.loadItems();

    }

    logItemRenderer(x: ILogItem) {

        const json = this.parseJson(x.lines ??= "");

        let className = x.type ?? "info";

        if(x.error || /error/i.test(x.lines)) {
            className += " error";
        } else if (/warn/i.test(x.lines)) {
            className += " warn";
        }

        if(json) {
            return <log-item class={className}>
                <time
                    text={DateFormats.timeShort(x.time)}/>
                <LogNode
                    json={json}/>
            </log-item>;
        }

        
        return <log-item class={className}>
            <time
                styler-grid-column="1"
                text={DateFormats.timeShort(x.time)}/>
            <div
                styler-grid-column="2"
                innerHTML={Terminal.parse(x.lines ?? "")}></div>
        </log-item>;
    }

    async loadItems() {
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

    private parseJson(line: string) {
        const s = line.trim();
        const c = s.charCodeAt(0);

        const maybeJson =
        c === 123 || // {
        c === 91  || // [
        c === 34  || // "
        (c >= 48 && c <= 57) || // 0-9
        c === 45  || // -
        s === "true" ||
        s === "false" ||
        s === "null";
        if(!maybeJson) {
            return;
        }

        try {
            let json = JSON.parse(s);
            return json;
        } catch {
            return;
        }
    }
}