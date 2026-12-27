extends RefCounted
## Les icones des boutons de conduite : des traits ronds, lisibles d'un coup d'oeil, sans un mot.
const ENCRE := Color("1b2f33")

static func trait_(ci: CanvasItem, P: Array, k: Color, e: float) -> void:
	var v := PackedVector2Array(P)
	ci.draw_polyline(v, k, e, true)
	for p in [v[0], v[v.size() - 1]]: ci.draw_circle(p, e * 0.5, k, true, -1, true)

## un bouton rond : son fond, son bord, et un halo qui bat quand il attend le doigt
static func bouton(ci: CanvasItem, c: Vector2, r: float, fond: Color, nom: String, k: Color, bat := false) -> void:
	if bat:
		var t := fmod(Time.get_ticks_msec() / 1000.0, 1.3) / 1.3
		ci.draw_arc(c, r + 3.0 + 9.0 * t, 0, TAU, 56, Color(fond, 0.85 * (1.0 - t)), 4.0, true)
	ci.draw_circle(c + Vector2(0, 2.5), r + 1.0, Color(0.1, 0.15, 0.2, 0.25), true, -1, true)
	ci.draw_circle(c, r, ENCRE, true, -1, true)
	ci.draw_circle(c, r - 2.2, fond, true, -1, true)
	dessiner(ci, nom, c, r / 21.0, k)

static func dessiner(ci: CanvasItem, nom: String, c: Vector2, s: float, k: Color) -> void:
	var p := func(x: float, y: float) -> Vector2: return c + Vector2(x, y) * s
	var e := 2.3 * s
	match nom:
		"portes", "fermer":
			# les deux battants vitres, et les fleches qui les ecartent ou les ramenent
			for q: float in [-1.0, 1.0]:
				var o: float = 1.2 if nom == "fermer" else 3.4
				trait_(ci, [p.call(q * o, -9), p.call(q * (o + 5.4), -9), p.call(q * (o + 5.4), 8), p.call(q * o, 8), p.call(q * o, -9)], k, e * 0.85)
				trait_(ci, [p.call(q * (o + 2.7), -5.6), p.call(q * (o + 2.7), 0.5)], k, e)
				var x: float = q * (14.6 if nom == "portes" else 9.6); var d: float = q * (-3.2 if nom == "portes" else 3.2)
				if nom == "portes": trait_(ci, [p.call(x + d, -4), p.call(x, -0.5), p.call(x + d, 3)], k, e * 0.9)
				else: trait_(ci, [p.call(x + d, -4), p.call(x, -0.5), p.call(x + d, 3)], k, e * 0.9)
		"partir":
			ci.draw_colored_polygon(PackedVector2Array([p.call(-5.5, -8.5), p.call(9, 0), p.call(-5.5, 8.5)]), k)
			trait_(ci, [p.call(-5.5, -8.5), p.call(9, 0), p.call(-5.5, 8.5), p.call(-5.5, -8.5)], k, e * 1.3)
		"klaxon":
			ci.draw_colored_polygon(PackedVector2Array([p.call(-9, -3), p.call(-3, -3), p.call(5, -8), p.call(5, 8), p.call(-3, 3), p.call(-9, 3)]), k)
			ci.draw_arc(p.call(4, 0), 7 * s, -0.8, 0.8, 10, k, e * 0.8, true)
		"cloche":
			ci.draw_colored_polygon(PackedVector2Array([p.call(-8, 5), p.call(-6, 1), p.call(-5.4, -4), p.call(-2.6, -7.6), p.call(2.6, -7.6), p.call(5.4, -4), p.call(6, 1), p.call(8, 5)]), k)
			ci.draw_circle(p.call(0, 7.6), 2.4 * s, k, true, -1, true); ci.draw_circle(p.call(0, -8.6), 1.7 * s, k, true, -1, true)
		"sifflet":
			# le sifflet, sa bille et trois traits de son
			ci.draw_circle(p.call(2.5, 3), 6.4 * s, k, true, -1, true)
			trait_(ci, [p.call(-9, -1.4), p.call(3, -1.4)], k, 4.4 * s)
			ci.draw_circle(p.call(2.5, 3), 2.2 * s, ENCRE, true, -1, true)
			for a: float in [-2.2, -1.57, -0.94]: trait_(ci, [p.call(2.5 + cos(a) * 9.0, 0.5 + sin(a) * 8.0), p.call(2.5 + cos(a) * 12.0, 0.5 + sin(a) * 11.0)], k, e * 0.75)
		"urgence":
			trait_(ci, [p.call(0, -8), p.call(0, 1.5)], k, 4.4 * s)
			ci.draw_circle(p.call(0, 7.6), 2.6 * s, k, true, -1, true)
		"carte":
			trait_(ci, [p.call(-9, -5.5), p.call(-3, -8), p.call(3, -5.5), p.call(9, -8), p.call(9, 5.5), p.call(3, 8), p.call(-3, 5.5), p.call(-9, 8), p.call(-9, -5.5)], k, e * 0.85)
			trait_(ci, [p.call(-3, -8), p.call(-3, 5.5)], k, e * 0.7); trait_(ci, [p.call(3, -5.5), p.call(3, 8)], k, e * 0.7)
		"remettre":
			ci.draw_arc(c, 8 * s, -PI * 0.35, PI * 1.35, 26, k, e, true)
			ci.draw_colored_polygon(PackedVector2Array([p.call(0.5, -11.5), p.call(9.5, -8.5), p.call(3.2, -2)]), k)
		"frein":
			# le disque et ses machoires, comme le voyant d'une auto
			ci.draw_arc(c, 6.2 * s, 0, TAU, 32, k, e, true)
			ci.draw_arc(c, 10.4 * s, PI * 0.72, PI * 1.28, 12, k, e, true); ci.draw_arc(c, 10.4 * s, -PI * 0.28, PI * 0.28, 12, k, e, true)
			ci.draw_circle(c, 1.9 * s, k, true, -1, true)
		"gaz":
			for y: float in [-4.0, 3.5]: trait_(ci, [p.call(-6.5, y + 3), p.call(0, y - 3.5), p.call(6.5, y + 3)], k, e * 1.25)
