// Interpretação limitada, inteiramente no controle. Uma pista nunca dispara fala sozinha.
function interpretarPista(frase) {
  const texto=frase.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const incerto='Não tenho certeza. Diga só o que apareceu ou use os botões.';
  if(!texto || /\?|\b(nao|nem|nunca|sera|talvez|acho|parece|pode|ou|qual|quant[oa]s?|perdao|desculpa|quer dizer|na verdade|corrigindo|queria|procure|busque|pegue|cad[e]|onde|alguma|nenhum|zero|quatro|cinco|seis|sete|oito|nove|dez)\b/.test(texto))return {erro:incerto};
  const tokens=texto.match(/[a-z]+|[0-9]+/g)||[];
  const reconhecer=map=>[...new Set(tokens.map(t=>Object.prototype.hasOwnProperty.call(map,t)?map[t]:null).filter(Boolean))];
  const objetos=reconhecer({bola:'bola',bolinha:'bola',bolas:'bola',bolinhas:'bola',maca:'maçã',macas:'maçã',cachorro:'cachorro',cachorrinho:'cachorro',cachorros:'cachorro',cachorrinhos:'cachorro',circulo:'círculo',circulos:'círculo',quadrado:'quadrado',quadrados:'quadrado',triangulo:'triângulo',triangulos:'triângulo'});
  const cores=reconhecer({azul:'azul',azuis:'azul',azulzinha:'azul',vermelha:'vermelho',vermelho:'vermelho',vermelhas:'vermelho',vermelhos:'vermelho',amarelo:'amarelo',amarela:'amarelo',amarelos:'amarelo',amarelas:'amarelo'});
  const numeros=reconhecer({1:'1',um:'1',uma:'1',2:'2',dois:'2',duas:'2',3:'3',tres:'3'});
  if(objetos.length>1||cores.length>1||numeros.length>1||tokens.some(t=>/^\d+$/.test(t)&&!['1','2','3'].includes(t)))return {erro:incerto};
  const obj=objetos[0],cor=cores[0],n=numeros[0];
  if(n&&(obj||/\b(pecas?|bloquinhos?|blocos?|brinquedos?|cubos?)\b/.test(texto)||tokens.length===1)&&(!obj||n!=='1')){
    return {acao:'answer',valor:n,rotulo:'Contar até '+n};
  }
  if(obj&&cor&&obj!=='cachorro'){
    if(['círculo','triângulo','quadrado'].includes(obj))return {acao:'figure',valor:obj+' '+cor,rotulo:obj+' '+cor};
    const grupo=obj+' '+(cor==='azul'?cor:cor.slice(0,-1)+'a');
    return {acao:'say',valor:'Uma '+grupo+'! O que mais tem essa cor?',rotulo:grupo};
  }
  if(obj||cor)return {acao:'answer',valor:obj||cor,rotulo:obj||cor};
  return {erro:incerto};
}
if(typeof module!=='undefined')module.exports=interpretarPista;
