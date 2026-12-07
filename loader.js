(() => {
    const base = new URL(".", document.currentScript.src);
    const name = "bounce-and-bank";
    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

    function triple(element, key, fallback) {
        const parts = element.getAttribute(key)?.trim().split(/\s+/).map(Number);
        return parts?.length === 3 && parts.every(Number.isFinite) ? parts : fallback;
    }

    async function release() {
        const result = await fetch(new URL("current.json", base), {
            cache: "no-store", signal: AbortSignal.timeout(10000)
        });
        if (!result.ok) throw new Error("Could not read the Bounce & Bank release manifest.");
        const { version } = await result.json();
        if (typeof version !== "string" || !/^v[0-9]+\.[0-9]+\.[0-9]+$/.test(version))
            throw new Error("Invalid Bounce & Bank release version.");
        return version;
    }

    function script(url) {
        return new Promise((resolve, reject) => {
            const tag = document.createElement("script");
            tag.src = url.href;
            tag.onload = resolve;
            tag.onerror = () => reject(new Error("Could not load " + url.href));
            document.head.appendChild(tag);
        });
    }

    async function mountMachine(scene, version, element, machine, scoreBoard) {
        const [x, y, z] = triple(element, "position", [0, 0, 0]);
        const [, yaw] = triple(element, "rotation", [0, 0, 0]);
        const radians = yaw * Math.PI / 180;
        const sin = Math.sin(radians);
        const cos = Math.cos(radians);
        const placement = {
            machine,
            scoreBoard,
            toWorld: (a, b, c) => [x + a * cos + c * sin, y + b, z - a * sin + c * cos],
            localX: point => (point.x - x) * cos - (point.z - z) * sin
        };
        const cabinet = new BS.GameObject({
            name: "Bounce & Bank " + machine.toUpperCase(),
            localPosition: new BS.Vector3(x, y, z),
            localEulerAngles: new BS.Vector3(0, yaw, 0)
        });
        try {
            await cabinet.Async();
            await cabinet.AddComponent(new BS.AssetBundle(
                new URL("bounce-" + version + "-windows.bundle", base).href, "", "",
                new URL("bounce-" + version + "-android.bundle", base).href, "", "", false, false));
            await cabinet.AddComponent(new BS.KitItem("*"));
            const objects = new Map();
            placement.find = async name => objects.get(name);
            for (let attempt = 0; attempt < 40; attempt++) {
                objects.clear();
                cabinet.Traverse(object => objects.set(object.name, object));
                if (objects.has("Bounce letter Z") && objects.has("Bounce machine tag")
                    && objects.has("Bounce chip grip") && objects.has("Chip") && objects.has("Bounce rank 5")) {
                    for (const [name, suffix, takeOwnershipOnGrab] of [
                        ["Chip", "chip", false], ["Bounce chip grip", "grip", true]
                    ]) {
                        const object = objects.get(name);
                        await scene.SetNetworkId(object, "bounce:" + machine + ":" + suffix);
                        await object.AddComponent(new BS.SyncedObject({
                            takeOwnershipOnGrab, takeOwnershipOnCollision: false,
                            takeOwnershipOnProximity: false, resetAfterSeconds: 0
                        }));
                    }
                    objects.get("Bounce machine tag").GetComponent(BS.CT.Text).text = machine.toUpperCase();
                    await BounceGame.mount(scene, placement);
                    return;
                }
                await wait(250);
            }
            throw new Error("The cabinet did not appear after loading its bundle.");
        } catch (error) {
            await cabinet.Destroy();
            throw error;
        }
    }

    async function mount() {
        const elements = document.querySelectorAll('bs-snippet[name="' + name + '"]');
        if (!elements.length) return;
        const scene = BS.Scene.GetInstance();
        await scene.WaitForUnityLoaded();
        const { slug, url } = await BS.PersistFileBridge.info(scene);
        const host = url && new URL(url).hostname;
        const world = (host && /^([a-f0-9]{6})\.worldspace\.host$/.exec(host)?.[1]) || slug;
        if (!/^[a-f0-9]{6}$/.test(world ?? ""))
            throw new Error("Open a published Altspace world to resolve its Bounce & Bank scoreboards.");
        const version = await release();
        globalThis.BounceSnippetLoading = true;
        await script(new URL("game-" + version + ".js", base));
        const machines = new Set();
        const pending = [];
        for (const element of elements) {
            const machine = (element.getAttribute("machine") || "BB1").trim().toLowerCase();
            if (!/^[a-z0-9][a-z0-9_-]{0,47}$/.test(machine) || machines.has(machine)) {
                console.warn("Bounce & Bank requires a unique machine tag in this world:", machine);
                continue;
            }
            machines.add(machine);
            const scoreBoard = world === "b0922e" && machine === "bb1" ? "bounce" : "bounce:" + world + ":" + machine;
            pending.push(mountMachine(scene, version, element, machine, scoreBoard)
                .catch(error => console.error("Bounce & Bank " + machine + ":", error)));
        }
        await Promise.all(pending);
    }

    window.addEventListener("bs-loaded", () => {
        mount().catch(error => console.error("Bounce & Bank snippet:", error));
    });
})();
