import XNode from "@web-atoms/core/dist/core/XNode.js";

import "./LogNode.global.css";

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

export default function LogNode({ json, ... a}) {

    if(Array.isArray(json)) {
        return <log-node { ... a} >
            <span text="["/>
            { ... json.map((x) => Array.from(prepare(x))).flat()}
            <span text="]"/>
        </log-node>        
    }

    return <log-node { ... a} >
        { ... Array.from(prepare(json))}
    </log-node>

}