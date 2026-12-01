// === 伤害计算模块 (Gen 3 公式) ===
// 公式: Damage = floor(floor(floor(2*Lv/5+2) * Power * A/D)/50 + 2) * Modifiers
// Modifiers = STAB * TypeEffectiveness * Random * Weather * Burn * ...

function calcDamage(attacker, defender, move, weather) {
  const { LevelChart: L } = window;
  const level = attacker.level;
  const TC = window.TypeChart;
  
  // 变化类技能不造成伤害
  if (move.category === 'Status' || move.power === 0) return { damage: 0, effectiveness: 1.0 };
  
  // 固定伤害技能
  if (move.effect === 'fixed_damage:20') return { damage: 20, effectiveness: 1.0, fixed: true };
  
  // 一击必杀
  if (move.effect === 'ohko') {
    return { damage: defender.currentHP, effectiveness: 1.0, ohko: true };
  }
  
  // 确定使用攻击值还是特攻值
  const isPhys = TC.isPhysical(move.type);
  let atkStat, defStat;
  
  if (isPhys) {
    atkStat = attacker.stats.atk;
    defStat = defender.stats.def;
    // 能力等级修正
    atkStat = Math.floor(atkStat * window.PokemonData.getStatStageMult(attacker.statStages.atk));
    defStat = Math.floor(defStat * window.PokemonData.getStatStageMult(defender.statStages.def));
    // 灼伤减半物理攻击
    if (attacker.status === 'burn') atkStat = Math.floor(atkStat / 2);
  } else {
    atkStat = attacker.stats.spa;
    defStat = defender.stats.spd;
    atkStat = Math.floor(atkStat * window.PokemonData.getStatStageMult(attacker.statStages.spa));
    defStat = Math.floor(defStat * window.PokemonData.getStatStageMult(defender.statStages.spd));
  }
  
  // 基础伤害
  let damage = Math.floor(Math.floor(2 * level / 5 + 2) * move.power * atkStat / defStat / 50) + 2;
  
  // STAB (同属性加成)
  const stab = attacker.types.includes(move.type) ? 1.5 : 1.0;
  damage = Math.floor(damage * stab);
  
  // 属性克制
  const effectiveness = TC.getEffectiveness(move.type, defender.types);
  damage = Math.floor(damage * effectiveness);
  
  // 天气修正
  if (weather === 'rain') {
    if (move.type === 'Water') damage = Math.floor(damage * 1.5);
    if (move.type === 'Fire') damage = Math.floor(damage * 0.5);
  } else if (weather === 'sun') {
    if (move.type === 'Fire') damage = Math.floor(damage * 1.5);
    if (move.type === 'Water') damage = Math.floor(damage * 0.5);
  }
  
  // 随机数 (0.85 ~ 1.00)
  const random = (85 + Math.floor(Math.random() * 16)) / 100;
  damage = Math.floor(damage * random);
  
  // 最小伤害1 (如果命中且有伤害)
  if (damage < 1) damage = 1;
  
  return { damage, effectiveness, stab, random };
}

window.DamageCalc = { calcDamage };
