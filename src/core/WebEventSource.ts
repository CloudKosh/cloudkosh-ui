export default class WebEventSource<T = any> {
    
    source: EventSource;

    queue = [] as T[];

    pendingResolve = void 0;
    pendingReject = void 0;
    closed = false;

    private onMessage = (ev: MessageEvent) => {
        try {
            const item = JSON.parse(ev.data);
            this.queue.push(item);
            this.pendingResolve?.();
        } catch (error) {
            console.error(error);
        }
    };

    private onOpen = () => this.items.clear();

    constructor(url: URL, private items: T[]) {
        this.source = new EventSource(url);

        this.source.addEventListener("message", this.onMessage);

        this.source.addEventListener("open", this.onOpen);


        (async () => {
            for await(const item of this.watch()) {
                items.add(item);
            }
        })()
            .catch(console.error);
    }


    [Symbol.dispose]() {
        this.closed = true;
        this.source.removeEventListener("open", this.onOpen);
        this.source.removeEventListener("message", this.onMessage);
        this.source.close();
    }

    dispose() {
        this[Symbol.dispose]();
    }

    async *watch() {

        for(;;) {

            const list = this.queue;
            this.queue = [];

            for(const item of list) {
                yield item;
            }

            await new Promise((resolve, reject) => {
                this.pendingReject = reject;
                this.pendingResolve = resolve;
            });

            if(this.closed) {
                break;
            }
        }

        this.source.removeEventListener("message", this.onMessage);

    }

}