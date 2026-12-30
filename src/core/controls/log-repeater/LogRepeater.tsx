import AtomRepeater from "@web-atoms/web-controls/dist/basic/AtomRepeater.js";

import "./LogRepeater.global.css";

export default class LogRepeater extends AtomRepeater {

    declare autoScroll: boolean;

    // private scrolling = false;

    // private timeout = void 0;

    constructor(app, e = document.createElement("log-repeater")) {
        super(app, e);
        // this.autoScroll = true;

        // this.footerRenderer = () => <i
        //     event-click={() => {
        //             this.autoScroll = !this.autoScroll;
        //             if(this.autoScroll) {
        //                 this.scrollToLast();
        //             }
        //         }
        //     }
        //     styler-cursor="pointer"
        //     styler-color={Bind.oneWay(() => this.autoScroll ? "blue" : "gray")}
        //     title={Bind.oneWay(() => this.autoScroll ? "Scroll to bottom on" : "Scroll to bottom off")}
        //     class="fa-duotone fa-solid fa-angles-down"/>;
        // this.footer = true;

        // const onScroll = (e) => {
        //     if(this.scrolling) {
        //         return;
        //     }

        //     let current = this.element;
        //     while(current && current.scrollHeight <= current.clientHeight) {
        //         current = current.parentElement;
        //     }

        //     if(current) {
        //         this.autoScroll = (current.scrollTop + current.clientHeight) === current.scrollHeight;
        //     }
            
        // };


        // window.addEventListener("scroll", onScroll, { passive: true, capture: true });
        // this.registerDisposable({
        //     dispose() {
        //         window.removeEventListener("scroll", onScroll, { capture: true });
        //     }
        // });

        // this.bindEvent(this.element, "itemsUpdated", () => {
        //     if(!this.autoScroll) {
        //         return;
        //     }
        //     this.queueScrollToLast();
        // });
    }

    // queueScrollToLast() {
    //     clearTimeout(this.timeout);
    //     this.timeout = setTimeout(() => this.scrollToLast(), 250);
    // }

    // scrollToLast() {
    //     const last = this.items?.at(-1);
    //     if(!last) {
    //         return;
    //     }
    //     this.scrolling = true;
    //     this.elementForItem(last)?.scrollIntoView({ behavior: "instant" });
    //     setTimeout(() => this.scrolling = false, 500);
    // }

}