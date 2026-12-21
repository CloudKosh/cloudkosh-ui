import XNode from "@web-atoms/core/dist/core/XNode.js";
import { Inject } from "@web-atoms/core/dist/di/Inject.js";
import { ContentPage } from "@web-atoms/web-controls/dist/mobile-app/MobileApp.js";
import EntityService from "../../../../core/EntityService.js";
import { ILogItem, LogItem } from "../../../../model/model.js";
import AtomRepeater from "@web-atoms/web-controls/dist/basic/AtomRepeater.js";
import DateTime from "@web-atoms/date-time/dist/DateTime.js";
import Terminal from "../../../../core/terminal/Terminal.js";

export default class ContainerLogsPage extends ContentPage<{ serverID, container }> {

    pre: HTMLPreElement;

    @Inject
    private entityService: EntityService;

    private lastID = 0;

    private items = [] as ILogItem[];
    

    async init() {


        this.renderer = <div>
            <pre>
                <AtomRepeater
                    items={this.items}
                    itemRenderer={(x) => this.logItemRenderer(x)}
                    />
            </pre>
        </div>

        this.pre = this.element.querySelector("pre");

        await this.loadItems();

    }

    logItemRenderer(x: ILogItem) {

        const json = this.parseJson(x.lines ??= "");

        if(json) {
            return <div>
                <time text={DateTime.from(x.time).time}/>
                { ... Object.entries(json).map(([key,value]) =>
                    <span>
                        <label text={key}/>
                        <span text="="/>
                        <label text={value}/>
                    </span>
                )}
            </div>;
        }

        
        return <div>
            <time text={DateTime.from(x.time).time}/>
            <div innerHTML={Terminal.parse(x.lines ?? "")}></div>
        </div>;
    }

    async loadItems() {
        const { serverID, container } = this.parameters;
        const { lastID } = this;

        let q = this.entityService.query(LogItem);

        q = q.where({ serverID, container}, (p) => (x) => x.container === p.container && x.serverID === p.serverID);
        
        const items = lastID
            ? await q.where({ lastID }, (p) => (x) => x.logItemID > p.lastID).orderBy((x) => x.logItemID).toPage({ size: 500 })
            : await q.orderByDescending((x) => x.logItemID).toPage({ size: 100 });

        // if(lastID) {
        //     this.items.addAll(items.items);
        // } else {
        //     this.items.addAll(items.items.reverse());
        // }

        if(lastID) {
            items.items = items.items.reverse();
        }

        this.items.addAll(items.items);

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

            if(Array.isArray(json)) {
                json = { items: json };
            }

            return this.flatten(json, {});
        } catch {
            return;
        }
    }

    flatten(json: any, target = {}, prefix = "") {

        if(Array.isArray(json)) {

            let i = 0;
            for(const item of json) {
                this.flatten(item, target, `${prefix}[${i++}]`);
            }

            return target;
        }

        for(const [key, value] of Object.entries(json) ) {

            const keyLabel = prefix ? `${prefix}.${key}` : key;

            if(value === null) {
                target[keyLabel] = null;
                continue;
            }

            if(Array.isArray(value) || typeof value === "object") {
                this.flatten(value, target, `${keyLabel}`)
                continue;
            }

            target[keyLabel] = value;

        }

        return target;
    }
}