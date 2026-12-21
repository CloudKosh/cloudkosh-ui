import XNode from "@web-atoms/core/dist/core/XNode.js";

import "./LogNode.global.css";

function *prepare(json, prefix = "") {

    if(json === void 0) {
        return;
    }

    if(json === null) {
        yield <span text="null"/>;
        return;
    }

    if(Array.isArray(json)) {
        yield <span text="["/>;
        for(const item of json) {
            yield * prepare(item);
        }
        yield <span text="]"/>;
        return;
    }

    if(typeof json !== "object") {
        yield <span text={JSON.stringify(json)}/>
        return;
    }

    for(const [key, value] of Object.entries(json)) {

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