"""Télécharge depuis l'API publique de Poly Haven (tout est CC0) :
- le catalogue complet (catalogue_modeles.json, catalogue_textures.json) ;
- une sélection de modèles (arbres, buissons, rochers, mobilier urbain) en glTF 1k ;
- une sélection de textures photo (brique, toits, enduits, pavés, bitume, bois, herbe) en JPG 1k.
Usage : python3 polyhaven.py <dossier_de_sortie>"""
import json, os, sys, time, urllib.request

API = "https://api.polyhaven.com"
UA = {"User-Agent": "LigneHorizon-jeu-mobile/1.0 (asset fetch for a personal game, github.com/malododo)"}
OUT = sys.argv[1] if len(sys.argv) > 1 else "out"


def get(url, raw=False):
    for essai in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                d = r.read()
                return d if raw else json.loads(d)
        except Exception as e:  # noqa: BLE001
            print("  échec", url, e)
            time.sleep(2)
    return None


def save(url, path):
    if os.path.exists(path):
        return True
    d = get(url, raw=True)
    if d is None:
        return False
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(d)
    return True


def has(info, words):
    txt = " ".join(info.get("categories", []) + info.get("tags", []) + [info.get("name", "")]).lower()
    return any(w in txt for w in words)


os.makedirs(OUT, exist_ok=True)
modeles = get(API + "/assets?t=models") or {}
textures = get(API + "/assets?t=textures") or {}
json.dump(modeles, open(f"{OUT}/catalogue_modeles.json", "w"), ensure_ascii=False, indent=1)
json.dump(textures, open(f"{OUT}/catalogue_textures.json", "w"), ensure_ascii=False, indent=1)
print(len(modeles), "modèles,", len(textures), "textures au catalogue")

# --- Modèles : nature et mobilier urbain, pas trop lourds pour un téléphone
GROUPES = {
    "arbres": ["tree", "fir", "pine", "birch", "oak", "maple"],
    "buissons": ["shrub", "bush", "hedge", "fern", "grass"],
    "rochers": ["rock", "boulder", "stone"],
    "ville": ["bench", "lamp", "street", "barrier", "bollard", "bin", "barrel", "crate", "pallet", "fence", "sign", "hydrant", "planter", "bicycle", "wheelbarrow"],
}
pris = {}
for gid, mots in GROUPES.items():
    cand = [(k, v) for k, v in modeles.items() if has(v, mots) and k not in pris]
    cand.sort(key=lambda kv: (kv[1].get("polycount") or 10**7))
    for k, v in cand[:18]:
        pc = v.get("polycount") or 0
        if pc > 120000:
            continue
        pris[k] = gid
print("modèles retenus :", len(pris))
manifeste = {}
for k, gid in pris.items():
    f = get(f"{API}/files/{k}")
    try:
        g = f["gltf"]["1k"]["gltf"]
    except (TypeError, KeyError):
        continue
    base = f"{OUT}/modeles/{gid}/{k}"
    ok = save(g["url"], f"{base}/{k}.gltf")
    for rel, inc in (g.get("include") or {}).items():
        ok = save(inc["url"], f"{base}/{rel}") and ok
    if ok:
        manifeste[k] = {"groupe": gid, "nom": modeles[k].get("name"), "polycount": modeles[k].get("polycount"), "auteurs": list((modeles[k].get("authors") or {}).keys())}
        print("  ok", gid, k, modeles[k].get("polycount"))

# --- Textures photo pour bâtiments, sols et voies
TGROUPES = {
    "brique": ["brick"],
    "toit": ["roof", "tiles", "slate", "shingle"],
    "enduit": ["plaster", "stucco", "concrete wall", "painted"],
    "pierre": ["stone wall", "castle", "sandstone", "limestone"],
    "paves": ["cobble", "paving", "pavement", "sett"],
    "bitume": ["asphalt", "road"],
    "bois": ["wood", "plank"],
    "herbe": ["grass", "meadow", "forest ground", "moss"],
    "ballast": ["gravel", "rocks ground", "ballast"],
}
tman = {}
for gid, mots in TGROUPES.items():
    cand = [k for k, v in textures.items() if has(v, mots) and k not in tman]
    cand.sort(key=lambda k: -(textures[k].get("download_count") or 0))
    for k in cand[:6]:
        f = get(f"{API}/files/{k}")
        if not f:
            continue
        cartes = {}
        for carte in ["Diffuse", "nor_gl", "Rough", "AO", "Displacement"]:
            try:
                u = f[carte]["1k"]["jpg"]["url"]
            except (KeyError, TypeError):
                try:
                    u = f[carte]["1k"]["png"]["url"]
                except (KeyError, TypeError):
                    continue
            ext = u.rsplit(".", 1)[-1]
            p = f"{OUT}/textures/{gid}/{k}/{carte}.{ext}"
            if save(u, p):
                cartes[carte] = os.path.relpath(p, OUT)
        if "Diffuse" in cartes:
            tman[k] = {"groupe": gid, "nom": textures[k].get("name"), "cartes": cartes}
            print("  ok texture", gid, k)

json.dump({"modeles": manifeste, "textures": tman, "licence": "CC0 - Poly Haven (polyhaven.com)"}, open(f"{OUT}/manifeste.json", "w"), ensure_ascii=False, indent=1)
print("fini :", len(manifeste), "modèles,", len(tman), "textures")
