import { brocade } from "./brocade.js";
import * as T from "three";
import { studio } from "./sculpt.js";
const snow = 0xf5faff,
  shade = 0xb3d4ec,
  coal = 0x17142a,
  rose = 0xf07f76,
  gold = 0xffbd47,
  red = 0xb31635,
  ice = 0x35b9de,
  blue = 0x12548c,
  bark = 0x642e1c,
  oak = 0xab5629,
  skin = 0xffbb8a;
const sides = [-1, 1],
  { sin, cos, PI } = Math;

export function actor(id, n) {
  const { joint, oval: o, hoop, curve, turn, rod, add, finish } = studio(n);
  const root = joint(),
    body = joint(root),
    moves = [];
  function eyes(p, y, z, d, r) {
    const pair = joint(p, 0, y, z);
    for (const s of sides) {
      o(pair, coal, s * d, 0, 0, r, r * 1.35, r * 0.61);
      o(pair, snow, s * d - r * 0.22, r * 0.48, r * 0.57, r * 0.31);
    }
    moves.push(
      (t) =>
        (pair.scale.y =
          0.09 + 0.91 * Math.min(1, Math.abs(sin(1.48 * t + 0.8)) * 14)),
    );
  }
  function scarf(y, r) {
    for (let i = 0; i < 2; i++)
      hoop(body, i ? red : 0x861428, 0, y + 0.045 * i, 0, r, 0.036, true);
    const tail = joint(body, r * 0.65, y, r * 0.76);
    o(tail, red, 0, -0.116, 0, 0.052, 0.15, 0.035);
    for (let i = 0; i < 3; i++)
      o(
        tail,
        gold,
        0,
        -0.18 - 0.025 * i,
        0.01,
        0.049 - i * 0.006,
        0.009,
        0.031,
      );
    moves.push((t) => (tail.rotation.z = 0.47 + 0.23 * sin(t * 4)));
  }
  if (id === 6) {
    // Compact owl for offline / reduced detail.
    const head = joint(body, 0, 0.7, 0);
    o(body, shade, 0, 0.39, 0, 0.252, 0.323, 0.196);
    o(body, snow, 0, 0.38, 0.093, 0.198, 0.257, 0.142);
    o(head, snow, 0, 0, 0, 0.28, 0.238, 0.212);
    for (const s of sides) {
      o(head, shade, s * 0.103, -0.012, 0.162, 0.126, 0.133, 0.05);
      o(head, coal, s * 0.105, 0, 0.206, 0.081, 0.082, 0.022);
      o(head, gold, s * 0.105, 0, 0.22, 0.068, 0.07, 0.019);
      o(head, coal, s * 0.105, 0, 0.233, 0.044);
      o(head, snow, s * 0.105 - 0.012, 0.02, 0.271, 0.012);
      const wing = joint(body, s * 0.188, 0.534, -0.008);
      for (let i = 0; i < 6; i++)
        o(
          wing,
          i % 2 ? snow : shade,
          s * 0.022 * i,
          -0.192 + i * 0.026,
          0,
          0.058,
          0.222,
          0.119,
          s * 0.24,
        );
      for (let j = 0; j < 3; j++)
        o(
          body,
          gold,
          s * (0.064 + j * 0.033),
          0.08,
          0.094,
          0.021,
          0.029,
          0.071,
        );
      moves.push(
        (t) => (wing.rotation.z = s * (0.11 + 0.35 * Math.max(0, sin(t * 2)))),
      );
    }
    for (let j = 0; j < 3; j++)
      for (let i = -1; i <= 1; i++)
        o(
          body,
          0x8097ae,
          i * 0.086,
          0.4 - j * 0.066,
          0.231 - 0.018 * Math.abs(i) - 0.006 * j,
          0.023,
          0.009,
          0.009,
          i * 0.25,
        );
    rod(head, bark, [0, -0.045, 0.21], [0, -0.133, 0.25], 0.036, 0.003);
    moves.push((t) => {
      head.rotation.y = 0.72 * Math.tanh(2 * sin(t * 1.14));
      head.rotation.z = 0.174 * sin(t * 1.7);
      body.rotation.y = 0.12 * cos(t * 2);
    });
  } else if (id === 0) {
    // Mountain hare, hind paws stay planted during the anticipation squash.
    const fur = 0xe0e4eb;
    o(body, fur, 0, 0.282, 0, 0.195, 0.25, 0.16);
    o(body, snow, 0, 0.284, 0.096, 0.142, 0.199, 0.09);
    o(body, snow, -0.19, 0.19, -0.104, 0.094);
    const head = joint(body, 0, 0.535, 0.025);
    o(head, fur, 0, 0, 0, 0.211, 0.18, 0.18);
    eyes(head, 0.005, 0.158, 0.085, 0.029);
    for (const s of sides) {
      const ear = joint(head, s * 0.077, 0.116, 0);
      o(ear, fur, 0, 0.151, 0, 0.067, 0.196, 0.055);
      o(ear, 0xed918f, 0, 0.17, 0.029, 0.041, 0.14, 0.032);
      o(head, snow, s * 0.054, -0.057, 0.162, 0.065, 0.052, 0.047);
      for (let j = 0; j < 3; j++)
        rod(
          head,
          0x806573,
          [s * 0.069, -0.066, 0.202],
          [s * 0.238, -0.074 + j * 0.028, 0.19],
          0.003,
          0.001,
        );
      o(body, fur, s * 0.144, 0.144, -0.016, 0.098, 0.125, 0.129);
      o(body, snow, s * 0.133, 0.055, 0.091, 0.087, 0.058, 0.135);
      const paw = joint(body, s * 0.13, 0.346, 0.13);
      o(paw, fur, 0, -0.054, 0, 0.052, 0.102, 0.056);
      moves.push((t) => {
        ear.rotation.z = -s * (0.28 + 0.18 * sin(3 * t + s));
        paw.rotation.z = -s * (0.49 + 0.32 * sin(4 * t));
      });
    }
    o(head, rose, 0, -0.032, 0.208, 0.028, 0.021, 0.018);
    scarf(0.378, 0.147);
    moves.push((t) => {
      const hop = Math.max(0, sin(3.2 * t));
      body.position.y = 0.17 * hop;
      body.scale.y = 1 + 0.09 * sin(3.2 * t);
      head.rotation.z = 0.18 * sin(t * 2);
      head.rotation.y = 0.27 * sin(t * 2.7);
    });
  } else if (id === 1) {
    o(body, snow, 0, 0.227, 0, 0.279, 0.24, 0.254);
    o(body, snow, 0, 0.467, 0, 0.214, 0.2, 0.202);
    const head = joint(body, 0, 0.722, 0);
    o(head, snow, 0, 0, 0, 0.194, 0.182, 0.183);
    eyes(head, 0.018, 0.166, 0.064, 0.019);
    rod(
      head,
      0xff6820,
      [0, -0.015, 0.164],
      [0.036, -0.035, 0.338],
      0.036,
      0.003,
    );
    for (let i = -3; i <= 3; i++)
      o(head, coal, 0.023 * i, -0.083 + 0.003 * i * i, 0.162, 0.009);
    turn(head, coal, 0, 0.112, 0, [
      [0, 0],
      [0.23, 0],
      [0.23, 0.024],
      [0.137, 0.024],
      [0.153, 0.208],
      [0, 0.208],
    ]);
    hoop(head, red, 0, 0.174, 0, 0.139, 0.023, true);
    for (let i = 0; i < 3; i++)
      o(
        head,
        i === 1 ? red : 0x29805a,
        0.122 + i * 0.025,
        0.19 + i * 0.008,
        0.1,
        0.027,
        0.039,
        0.019,
        -i * 0.53,
      );
    for (const y of [0.23, 0.37, 0.49])
      o(body, coal, 0, y, y < 0.38 ? 0.237 : 0.2, 0.024);
    scarf(0.57, 0.177);
    for (const s of sides) {
      const arm = joint(body, s * 0.15, 0.49, 0);
      curve(
        arm,
        bark,
        [
          [0, 0, 0],
          [s * 0.134, 0.035, 0],
          [s * 0.225, 0.2, 0.031],
        ],
        0.017,
      );
      for (let i = -1; i <= 1; i++)
        rod(
          arm,
          bark,
          [s * 0.21, 0.169, 0.03],
          [s * (0.25 + i * 0.06), 0.264 - 0.038 * i, 0.06],
          0.012,
          0.006,
        );
      moves.push((t) => (arm.rotation.z = s * (0.4 * sin(t * 4 + s) - 0.14)));
    }
    moves.push((t) => {
      head.rotation.z = 0.18 * sin(t * 2);
      body.rotation.y = 0.32 * sin(t * 1.8);
    });
  } else if (id === 2) {
    // Log cabin, ridge, carved gable, glowing window, articulated chicken legs.
    const house = joint(body, 0, 0.37, 0);
    for (const s of sides) {
      const leg = joint(body, s * 0.145, 0, 0);
      rod(leg, oak, [0, 0.36, 0], [-s * 0.044, 0.21, -0.046], 0.07, 0.046);
      rod(leg, gold, [-s * 0.044, 0.21, -0.046], [0, 0.047, 0.02], 0.041, 0.03);
      for (let k = -1; k <= 1; k++) {
        const toe = [k * 0.101, 0.023, 0.174 - Math.abs(k) * 0.038];
        rod(leg, 0xdf8628, [0, 0.048, 0], toe, 0.035, 0.017);
        rod(leg, coal, toe, [toe[0] * 1.18, 0, toe[2] + 0.03], 0.018, 0.001);
      }
      moves.push((t) => {
        leg.position.y = 0.09 * Math.max(0, s * sin(t * 4));
        leg.position.z = 0.06 * s * cos(t * 4);
      });
      for (let i = 0; i < 7; i++) {
        const y = 0.056 * i;
        rod(
          house,
          i % 2 ? oak : bark,
          [-0.339, y, s * 0.224],
          [0.339, y, s * 0.224],
          0.037,
        );
        rod(house, oak, [s * 0.278, y, -0.28], [s * 0.278, y, 0.28], 0.036);
        o(house, 0xe29b54, s * 0.278, y, 0.284, 0.029, 0.029, 0.005);
      }
      for (let i = 0; i < 4; i++) {
        const x = s * (0.05 + 0.102 * i),
          y = 0.647 - 0.077 * i;
        rod(house, bark, [x, y, -0.338], [x, y, 0.337], 0.068);
        rod(house, snow, [x, y + 0.061, -0.338], [x, y + 0.061, 0.337], 0.072);
        o(house, snow, x, y + 0.056, 0.33, 0.072, 0.076, 0.073);
        rod(
          house,
          gold,
          [x, y - 0.025, 0.36],
          [x, y - 0.124, 0.36],
          0.016,
          0.001,
        );
      }
      rod(
        house,
        0x127e7a,
        [s * 0.17, 0.052, 0.282],
        [s * 0.17, 0.298, 0.282],
        0.04,
      );
    }
    for (let i = 0; i < 5; i++)
      rod(
        house,
        oak,
        [-0.29 + i * 0.053, 0.38 + i * 0.052, 0.22],
        [0.29 - i * 0.053, 0.38 + i * 0.052, 0.22],
        0.04,
      );
    add(
      house,
      new T.BoxGeometry(0.257, 0.231, 0.045),
      0xffc044,
      0,
      0.165,
      0.265,
    );
    for (const y of [0.04, 0.17, 0.29])
      rod(house, gold, [-0.153, y, 0.3], [0.153, y, 0.3], 0.014);
    rod(house, bark, [0, 0.06, 0.298], [0, 0.29, 0.298], 0.014);
    // Carved shutters, sill and cornice icicles.
    for (const s of sides) {
      for (let j = 0; j < 4; j++)
        rod(
          house,
          j % 2 ? 0x388480 : 0x125757,
          [s * 0.22, 0.072 + j * 0.059, 0.281],
          [s * 0.22, 0.126 + j * 0.059, 0.281],
          0.034,
        );
      for (let j = 0; j < 5; j++) {
        const x = s * (0.084 + j * 0.062),
          y = 0.644 - 0.047 * j;
        rod(
          house,
          0xb6f4ff,
          [x, y, 0.38],
          [x, y - 0.065 - 0.036 * sin(j * 7), 0.38],
          0.013,
          0.001,
        );
      }
      o(house, gold, s * 0.217, 0.185, 0.326, 0.018, 0.033, 0.012);
    }
    o(house, snow, 0, 0.038, 0.331, 0.181, 0.019, 0.035);
    o(house, 0xffd675, 0, 0.453, 0.274, 0.056, 0.055, 0.018);
    add(house, new T.BoxGeometry(0.097, 0.32, 0.115), red, 0.207, 0.59, -0.116);
    o(house, snow, 0.207, 0.752, -0.116, 0.083, 0.037, 0.088);
    moves.push((t) => {
      house.rotation.z = 0.067 * sin(t * 4);
      house.position.y = 0.37 + 0.029 * Math.abs(sin(t * 4));
      body.rotation.y = 0.31 * sin(t * 2);
    });
  } else {
    const witch = id === 3,
      maiden = id === 4,
      frost = id === 5;
    const coat = witch ? 0x593772 : maiden ? blue : red,
      edge = witch ? 0xd66436 : maiden ? ice : gold;
    const hair = witch ? 0xafa0a3 : maiden ? 0xf9b636 : snow;
    const head = joint(body, 0, 0.795, 0);
    const w = maiden ? 0.119 : 0.139;
    o(head, hair, 0, 0.03, -0.034, w * 1.14, 0.161, 0.136);
    o(head, skin, 0, 0, 0, w, 0.149, 0.124);
    eyes(head, 0.009, 0.111, 0.049, 0.014);
    for (const s of sides) {
      o(head, rose, s * 0.075, -0.028, 0.101, 0.027, 0.014, 0.012);
      o(
        head,
        hair,
        s * 0.052,
        0.041,
        0.111,
        0.032,
        frost ? 0.012 : 0.006,
        0.009,
        s * (witch ? 0.32 : -0.11),
      );
      o(head, hair, s * 0.051, 0.103, 0.071, 0.089, 0.047, 0.048, s * 0.43);
      o(head, hair, s * w, 0.01, 0.004, 0.026, 0.105, 0.05, s * 0.18);
      if (maiden) {
        const braid = joint(head, s * 0.111, -0.046, 0.048);
        for (let i = 0; i < 10; i++)
          o(
            braid,
            i % 2 ? 0xd78426 : hair,
            0.009 * (i % 2),
            -i * 0.026,
            0.008 * i,
            0.035 - i * 0.0015,
            0.028,
            0.026,
          );
        o(braid, ice, 0, -0.255, 0.084, 0.045, 0.02, 0.031);
        moves.push((t) => (braid.rotation.z = s * 0.19 + 0.16 * sin(2.4 * t)));
      }
    }
    curve(
      head,
      0x982e36,
      [
        [-0.032, -0.054, 0.111],
        [0, -0.065, 0.112],
        [0.032, -0.054, 0.111],
      ],
      0.005,
    );
    if (witch) {
      for (const s of sides) {
        hoop(head, 0xb26b24, s * 0.056, 0.013, 0.133, 0.044, 0.005);
        o(head, gold, s * 0.132, -0.066, 0.054, 0.013, 0.024, 0.016);
        for (let j = 0; j < 5; j++)
          o(
            head,
            0xe29b59,
            s * (0.012 + j * 0.029),
            0.181 - 0.002 * j * j,
            0.112 - 0.003 * j * j,
            0.009,
          );
      }
      rod(head, gold, [-0.015, 0.02, 0.133], [0.015, 0.02, 0.133], 0.005);
    }
    if (witch) {
      curve(
        head,
        skin,
        [
          [0, 0.013, 0.114],
          [0, -0.005, 0.193],
          [0, -0.048, 0.202],
        ],
        0.024,
      );
      o(head, 0x914932, 0.019, -0.026, 0.214, 0.008);
      o(head, skin, 0, -0.101, 0.086, 0.055, 0.042, 0.049);
      o(head, 0x973447, 0, 0.114, -0.025, 0.18, 0.098, 0.165);
      for (const s of sides) {
        o(head, red, s * 0.06, 0.216, -0.04, 0.082, 0.041, 0.053, s * 0.62);
        for (let j = 0; j < 4; j++)
          curve(
            head,
            hair,
            [
              [s * 0.108, 0.09, 0],
              [s * (0.15 + 0.014 * j), 0.025, -0.02 * j],
              [s * 0.179, -0.096, -0.026 * j],
              [s * (0.19 + j * 0.02), -0.105, -0.051],
            ],
            0.015,
          );
      }
    } else o(head, skin, 0, -0.02, 0.124, 0.021, 0.023, 0.021);
    if (frost) {
      for (let i = -5; i <= 5; i++) {
        const length = 0.137 - 0.016 * Math.abs(i);
        o(
          head,
          i % 2 ? snow : 0xd9e6f4,
          i * 0.021,
          -0.08 - length * 0.6,
          0.103 - 0.002 * i * i,
          0.031,
          length,
          0.048,
          -i * 0.071,
        );
      }
      for (const s of sides)
        o(head, snow, s * 0.046, -0.057, 0.155, 0.066, 0.025, 0.026, -s * 0.29);
      for (const s of sides)
        for (let j = 0; j < 4; j++) {
          curve(
            head,
            j % 2 ? 0xe2e8ff : snow,
            [
              [s * (0.047 + j * 0.014), -0.076, 0.127],
              [s * (0.037 + j * 0.011), -0.124, 0.144],
              [s * 0.015 * j, -0.187 - j * 0.01, 0.137],
              [s * (0.017 + j * 0.011), -0.204 - j * 0.009, 0.132],
            ],
            0.012,
          );
        }
      o(head, red, 0, 0.133, -0.012, 0.148, 0.118, 0.141);
      hoop(head, snow, 0, 0.101, 0, 0.146, 0.029, true);
      hoop(head, gold, 0, 0.148, 0, 0.142, 0.008, true);
      o(head, gold, 0, 0.174, 0.13, 0.023);
    }
    if (maiden) {
      for (let i = -5; i <= 5; i++) {
        const a = i * 0.26,
          x = 0.149 * sin(a),
          y = 0.041 + 0.156 * cos(a);
        o(head, ice, x, y, 0.005, 0.042, 0.084, 0.035, -a);
        o(head, gold, x * 1.22, y + 0.055 * cos(a), 0.038, 0.014);
        o(head, snow, x, y, 0.043, 0.012, 0.026, 0.01, -a);
      }
      for (const s of sides) {
        for (let j = 0; j < 5; j++)
          o(head, snow, s * 0.131, -j * 0.021, 0.103, 0.009);
        o(head, ice, s * 0.131, -0.109, 0.106, 0.014, 0.026, 0.014);
        curve(
          head,
          gold,
          [
            [s * 0.122, 0.098, 0.064],
            [s * 0.087, 0.161, 0.072],
            [0, 0.216, 0.078],
          ],
          0.006,
        );
      }
      o(head, blue, 0, 0.19, 0.05, 0.024, 0.044, 0.017);
      for (let i = -6; i <= 6; i++)
        o(
          head,
          snow,
          0.022 * i,
          0.122 - 0.0012 * i * i,
          0.117 - 0.0018 * i * i,
          0.013,
        );
    }
    const hem = maiden ? 0.209 : 0.245;
    if (!witch) {
      body.add(brocade(hem, maiden, n));
      for (const s of sides)
        o(body, coal, s * 0.088, 0.059, 0.046, 0.069, 0.061, 0.118);
      for (let i = 0; i < 28; i++) {
        const a = (PI * i) / 14;
        o(
          body,
          snow,
          hem * sin(a),
          0.119,
          hem * 0.81 * cos(a),
          0.032,
          0.04,
          0.031,
        );
        o(
          body,
          edge,
          0.205 * sin(a) * (hem / 0.245),
          0.194,
          0.169 * cos(a) * (hem / 0.245),
          0.012,
          0.024,
          0.012,
        );
      }
      curve(
        body,
        snow,
        [
          [0, 0.12, hem * 0.81],
          [0, 0.275, 0.154],
          [0, 0.465, 0.118],
          [0, 0.61, 0.12],
        ],
        0.025,
      );
      for (let i = 0; i < 4; i++)
        o(body, gold, 0, 0.25 + i * 0.084, 0.179 - i * 0.012, 0.014);

      // Embroidered vines follow the bell-shaped coat.
      for (const s of sides) {
        for (let j = 0; j < 9; j++) {
          const y = 0.215 + j * 0.026,
            z = (maiden ? 0.16 : 0.188) - j * (maiden ? 0.004 : 0.0065);
          const x = s * (0.069 + 0.013 * sin(j * 0.91));
          o(body, edge, x, y, z - 0.013, 0.006, 0.02, 0.007, s * 0.35 * cos(j));
          if (j % 2 === 0)
            o(
              body,
              maiden ? snow : gold,
              x + 0.015 * s,
              y,
              z - 0.022,
              0.009,
              0.019,
              0.008,
              -s * 0.7,
            );
        }
      }
    } else {
      o(body, coat, 0, 0.513, 0, 0.184, 0.174, 0.148);
      o(body, gold, 0, 0.55, 0.146, 0.02);
    }
    if (!witch)
      for (let j = -6; j <= 6; j++) {
        const a = j * 0.215;
        o(
          body,
          j % 2 ? gold : snow,
          0.136 * sin(a),
          0.592 - 0.056 * cos(a),
          0.134 * cos(a),
          0.012,
        );
      }
    o(body, witch ? edge : snow, 0, 0.641, 0, 0.186, 0.061, 0.15);
    for (const s of sides) {
      const arm = joint(body, s * 0.142, 0.59, 0);
      rod(arm, coat, [0, 0, 0], [s * 0.06, -0.148, 0.037], 0.058, 0.061);
      o(arm, coat, 0, 0, 0, 0.059);
      const elbow = joint(arm, s * 0.06, -0.136, 0.032);
      o(elbow, coat, 0, 0, 0, 0.063);
      rod(elbow, coat, [0, 0, 0], [s * 0.032, -0.126, 0.04], 0.057, 0.076);
      o(elbow, snow, s * 0.032, -0.126, 0.04, 0.077, 0.035, 0.079);
      o(elbow, edge, s * 0.039, -0.184, 0.061, 0.044, 0.063, 0.05);
      o(elbow, edge, s * 0.01, -0.172, 0.092, 0.019, 0.036, 0.022);
      if (s === 1 && !maiden) {
        const staff = joint(body, 0.316, 0.012, 0.159);
        rod(staff, witch ? bark : gold, [0, 0, 0], [0, 0.973, 0], 0.014);
        if (witch) {
          for (let k = -4; k <= 4; k++)
            rod(
              staff,
              k % 2 ? oak : gold,
              [0, 0.175, 0],
              [k * 0.024, -0.115, 0.025 * cos(k)],
              0.012,
              0.007,
            );
          staff.rotation.z = 0.24;
          staff.position.x = 0.405;
          staff.position.y = 0.075;
        } else {
          hoop(staff, gold, 0, 1.016, 0, 0.064, 0.009);
          add(
            staff,
            new T.OctahedronGeometry(0.044),
            ice,
            0,
            1.016,
            0,
            1,
            1.65,
            1,
          );
          for (let j = 0; j < 6; j++)
            o(
              staff,
              snow,
              0.064 * sin((j * PI) / 3),
              1.016 + 0.064 * cos((j * PI) / 3),
              0,
              0.012,
            );
          moves.push(
            (t) =>
              (staff.position.y = 0.013 + 0.064 * Math.max(0, sin(t * 2.2))),
          );
        }
        arm.rotation.z = 0.25;
        elbow.rotation.x = -1.24;
      } else
        moves.push((t) => {
          const salute = (0.5 + 0.5 * sin(t * 1.14 + s)) ** 2;
          arm.rotation.z =
            s * (0.42 + (maiden ? 0.81 : 0.59) * salute + 0.09 * sin(t * 2.7));
          elbow.rotation.z =
            s *
            (0.56 +
              (witch ? 0.71 : 0.95) * salute +
              0.27 * sin(5 * t + s) * salute);
          elbow.rotation.x = -0.52 - 0.33 * cos(2 * t + s);
        });
    }
    if (witch) {
      turn(body, bark, 0, 0, 0, [
        [0, 0],
        [0.176, 0.037],
        [0.262, 0.375],
        [0.275, 0.503],
        [0.247, 0.503],
        [0.236, 0.361],
      ]);
      for (let i = 0; i < 23; i++) {
        const a = (i * PI * 2) / 23;
        rod(
          body,
          oak,
          [0.171 * sin(a), 0.039, 0.171 * cos(a)],
          [0.267 * sin(a), 0.49, 0.267 * cos(a)],
          0.011,
        );
      }
      for (const [h, r] of [
        [0.095, 0.197],
        [0.42, 0.269],
        [0.49, 0.273],
      ])
        hoop(body, gold, 0, h, 0, r, 0.015, true);
      moves.push((t) => {
        body.rotation.z = 0.13 * sin(t * 3);
        body.position.y = 0.095 + 0.073 * sin(t * 3);
      });
    }
    moves.push((t) => {
      head.rotation.x =
        0.066 * sin(t * 2.6) + 0.121 * Math.max(0, cos(t * 1.75)) ** 6;
      head.rotation.z = 0.085 * sin(2.3 * t);
      head.rotation.y = 0.27 * sin(t * 1.9);
      body.rotation.y = 0.17 * sin(1.75 * t);
    });
  }
  finish();
  return {
    root,
    pose(t) {
      for (const move of moves) move(t);
    },
  };
}
