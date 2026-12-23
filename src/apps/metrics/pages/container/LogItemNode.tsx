import XNode from "@web-atoms/core/dist/core/XNode.js";
import { ILogItem } from "../../../../model/model.js";
import { DateFormats } from "../../../../core/DateFormats.js";
import Terminal from "../../../../core/terminal/Terminal.js";

import "./LogItemNode.global.css";

function *prepare(json, prefix = "") {

    if(json === void 0) {
        return;
    }

    if(json === null) {
        yield <log-value text="null"/>;
        return;
    }

    if(Array.isArray(json)) {
        yield <span text="["/>;
        let prefix = void 0;
        for(const item of json) {
            if(prefix) {
                yield prefix;
            }
            else {
                prefix = <span text=","/>
            }
            yield <log-value text={JSON.stringify(item)}/>
        }
        yield <span text="]"/>;
        return;
    }

    if(typeof json !== "object") {
        yield <span text={JSON.stringify(json)}/>
        return;
    }

    for(const [key, value] of Object.entries(json)) {
        const keyName = prefix ? `${prefix}.${key}` : key;

        if(Array.isArray(value)) {
            // nested arrays should be flattened
            yield <log-label text={keyName}/>
            yield <span text="="/>

            yield * prepare(value);

            continue;
        }

        if(typeof value === "object") {
            if(value === null) {
                yield <log-label text={keyName}/>
                yield <span text="="/>
                yield <log-value>null</log-value>
                yield <log-separator/>
                continue;
            }
            
            yield * prepare(value, keyName);

            continue;
        }

        yield <log-label text={keyName}/>
        yield <span text="="/>


        yield <log-value text={JSON.stringify(value)}/>
        yield <log-separator/>
    }

}

interface ILogItemParams {
    item: ILogItem;
    [x: string]: any;
}

const parseJson = (line: string) => {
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
};

export default function LogItemNode({ item, ... a}: ILogItemParams) {

    const json = parseJson(item.lines ??= "");

    let className = item.type ?? "info";

    if(item.error
        || /error/i.test(item.lines)
        || (/\d+/i.test(item.status) && Number(item.status) >= 399)
    ) {
        className += " error";
    } else if (/warn/i.test(item.lines)) {
        className += " warn";
    }


    if(json) {

        if(Array.isArray(json)) {
            return <log-item class={className}>
                <time text={DateFormats.timeShort(item.time)}/>
                <log-node { ... a} >
                    <span text="["/>
                    { ... json.map((x) => Array.from(prepare(x))).flat()}
                    <span text="]"/>
                </log-node>     
            </log-item>   
        }

        return <log-item class={className}>
            <time text={DateFormats.timeShort(item.time)}/>
            <log-node { ... a} >
                { ... Array.from(prepare(json))}
            </log-node>
        </log-item>
    }

    return <log-item class={className}>
                <time
                    styler-grid-column="1"
                    text={DateFormats.timeShort(item.time)}/>
                <div
                    styler-grid-column="2"
                    innerHTML={Terminal.parse(item.lines ?? "")}></div>
            </log-item>;
}
