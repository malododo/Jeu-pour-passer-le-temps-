extends RefCounted
## La taille du pays, et le glissement des lieux depuis qu'il a ete agrandi : chaque ville a garde sa taille, la campagne s'est etiree entre elles.
const W := 40000.0
const H := 27500.0
const LX := 40960.0        # le carre de tuiles qui contient le pays
const LZ := 32768.0
const VERSION := 2         # les parties plus anciennes sont converties a l'ouverture
const PAS := 50.0
const NX := 641
const NZ := 441
static var champ := PackedFloat32Array()
## de l'ancienne carte (32 km sur 22) a la nouvelle
static func glisse(x: float, z: float) -> Vector2:
	if champ.is_empty(): champ = FileAccess.get_file_as_bytes("res://donnees/champ.bin").to_float32_array()
	if champ.size() < NX * NZ * 2: return Vector2(x * 1.25, z * 1.25)
	var u := clampf(x / PAS, 0.0, NX - 1.001); var v := clampf(z / PAS, 0.0, NZ - 1.001)
	var i := int(u); var j := int(v); u -= i; v -= j
	var o := Vector2(x, z)
	for q in [[0, 0, (1.0 - u) * (1.0 - v)], [1, 0, u * (1.0 - v)], [0, 1, (1.0 - u) * v], [1, 1, u * v]]:
		var k: int = ((j + q[1]) * NX + i + q[0]) * 2
		o += Vector2(champ[k], champ[k + 1]) * float(q[2])
	return o
