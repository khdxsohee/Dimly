export namespace main {
	
	export class MonitorInfo {
	    id: number;
	    name: string;
	    brightness: number;
	    supported: boolean;
	
	    static createFrom(source: any = {}) {
	        return new MonitorInfo(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.name = source["name"];
	        this.brightness = source["brightness"];
	        this.supported = source["supported"];
	    }
	}

}

