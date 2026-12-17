import DISingleton from "@web-atoms/core/dist/di/DISingleton.js";
import { Inject } from "@web-atoms/core/dist/di/Inject.js";
import EntityService from "../../core/EntityService.js";
import { Bucket, Namespace } from "../../model/model.js";
import { CacheTTL } from "../../core/CacheTTL.js";


const cacheSeconds = CacheTTL.seconds.oneHour;

const cacheVersion = "c1";

@DISingleton()
export default class BucketService {

    @Inject
    private entityService: EntityService;

    async namespaceFrom(namespace: string | number) {
        let q = this.entityService.query(Namespace);
        q = typeof namespace !== "string" || /^\d+$/.test(namespace)
            ? q.where({ namespace}, (p) => (x) => x.id === p.namespace as any)
            : q.where({ namespace}, (p) => (x) => x.name === p.namespace as any);
        return q.firstOrDefault({
            cacheVersion,
            cacheSeconds
        });
    }

    async bucketFrom(namespace: string | number, bucket: string | number) {
        const ns = await this.namespaceFrom(namespace);
        let q = this.entityService.query(Bucket)
            .where({ id: ns.id}, (p) => (x) => x.namespaceID === p.id);
        q = typeof bucket !== "string" || /^\d+$/.test(bucket)
            ? q.where({ bucket}, (p) => (x) => x.bucketID === p.bucket as any)
            : q.where({ bucket}, (p) => (x) => x.name === p.bucket as any);
        return q.include((x) => x.namespace).firstOrDefault({
            cacheVersion,
            cacheSeconds
        });
    }
}