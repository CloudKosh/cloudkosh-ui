import DateTime from "@web-atoms/date-time/dist/DateTime.js";
import EntityService from "../../../../core/EntityService.js";
import { IServerMetric, IContainerMetric, ILogItem, IMetricItem, ServerMetric } from "../../../../model/model.js";


interface IContainerFolder {
    name: string;
    containers: IContainerMetric[];
}

declare module "../../../../model/model.js" {
    interface IServerMetric {
        folders: IContainerFolder[];
    }

    interface IContainerMetric {
        containerName?: string;
    }
}

function addSorted<T>(array:T[], item: T, by: (a: T) => string ) {
    array.push(item);
    array.sort((a, b) => by(a).localeCompare(by(b)));
    array.refresh();
}
export default class MetricsDb {

    servers = [] as IServerMetric[];

    containers = [] as IContainerMetric[];

    logs = [] as ILogItem[];

    metrics = [] as IMetricItem[];

    serverMap = new Map<string,IServerMetric>();
    serverFoldersMap = new Map<string,IContainerFolder>();
    containerMap = new Map<string,IContainerMetric>();

    getContainer(serverID: string, container: string) {
        const key = `${serverID}/${container}`;
        return this.containerMap.get(key);
    }

    constructor(
        private readonly entityService: EntityService,
        private readonly metricGroupID: number
    ) {

    }

    async loadContainers() {

        let q =  await this.entityService.query(ServerMetric);
        const { metricGroupID } = this;
        if(metricGroupID) {
            q = q.where({ metricGroupID }, (p) => (x) => x.metricGroupID === p.metricGroupID);
        }
        const servers = await q
            .include((x) => x.containers)
            .toArray({ hideActivityIndicator: true });

        for(const server of servers) {
            let s = this.serverMap.get(server.serverID);
            if(!s) {
                s = server;
                s.containers ??= [];
                s.folders ??= [];
                this.serverMap.set(server.serverID, s);
                addSorted(this.servers, s, (a) => a.serverID);
            }
            s.cpu = server.cpu;
            s.memory = server.memory;
            s.dateUpdated = DateTime.from(server.dateUpdated);
            s.status = server.status;
            for(const container of server.containers) {

                const key = container.serverID + "/" + container.container;
                const c = this.containerMap.get(key);
                if(!c) {
                    this.containerMap.set(key, container);
                    s.containers.add(container);
                    this.containers.push(container);
                    const folders = container.container.split("/");
                    if(folders.length===1) {
                        folders.push(folders[0]);
                    }
                    const [folder, name] = folders;
                    container.containerName = name;
                    const folderKey = `${container.serverID}/${folder}`
                    let cf = this.serverFoldersMap.get(folderKey);
                    if(!cf) {
                        cf = { name: folder, containers: [] };
                        this.serverFoldersMap.set(folderKey, cf);
                        addSorted(s.folders, cf, (a) => a.name);
                    }
                    // cf.containers.add(container);
                    addSorted(cf.containers, container, (a) => a.container);
                    container.dateUpdated = DateTime.from(container.dateUpdated);
                    continue;
                }
                c.cpu = container.cpu;
                c.memory = container.memory;
                c.dateUpdated = DateTime.from(container.dateUpdated);
                c.status = container.status;
            }
        }

        const stale = Date.now() - 18000;

        for(const s of this.servers) {
            s.status = s.dateUpdated.msSinceEpoch < stale
                ? "stopped"
                : "running";
        }

        for(const c of this.containers) {
            c.status = c.dateUpdated.msSinceEpoch < stale
                ? "stopped"
                : "running";
        }

    }


}