export const areas=['VAEs','Normalizing flows','EBMs','Score matching','Diffusion','Foundations'];
export type Section={title:string;status:string;understanding:string;confusion:string;equation:string;takeaway:string};
export type Attachment={id:string;name:string;type:string;size:number;section?:number};
export type Item={attachments?:Attachment[];id:string;kind:string;title:string;area:string;status:string;review:string;url:string;notes:string;equation:string;takeaway:string;sections:Section[];task:string;code:string;result:string;history:string[]};
export const section=(title:string):Section=>({title,status:'Not started',understanding:'',confusion:'',equation:'',takeaway:''});
export const makeItem=(title:string,area:string,kind='Concept'):Item=>({id:crypto.randomUUID(),kind,title,area,status:'Not started',review:'',url:'',notes:'',equation:'',takeaway:'',sections:kind==='Paper'?['Abstract & motivation','Setup & notation','Core method','Experiments','Discussion & limitations'].map(section):[],task:'',code:'',result:'',history:[]});
export function starter():Item[]{
 const items=[makeItem('Convolutional β-VAE on CIFAR-10','VAEs','Practice'),makeItem('Sliced Score Matching','Score matching','Paper'),makeItem('Denoising score matching','Score matching'),makeItem('Contrastive divergence & PCD','EBMs'),makeItem('Change of variables & coupling layers','Normalizing flows'),makeItem('From score models to diffusion','Diffusion'),makeItem('ELBO & reparameterization','VAEs')];
 items[0].task='1. Implement a convolutional encoder with μ and log-variance heads.\n2. Sample z using the reparameterization trick.\n3. Decode z to a 3 × 32 × 32 reconstruction.\n4. Track reconstruction and KL terms separately.\n5. Compare β values on a held-out set.';
 items[0].equation='L = E_q[−log pθ(x | z)] + β D_KL(qφ(z | x) ∥ p(z))';
 return items;
}
export const comparisons=[
 {name:'VAE',area:'VAEs',objective:'Maximize an evidence lower bound (ELBO).',density:'Latent-variable likelihood; marginal generally intractable.',sampling:'Sample z from the prior, then sample the decoder.',tradeoff:'Approximate posterior; reconstruction–regularization trade-off.',equation:'ELBO = E_q[log pθ(x | z)] − D_KL(qφ(z | x) ∥ p(z))'},
 {name:'Normalizing flow',area:'Normalizing flows',objective:'Exact maximum likelihood via change of variables.',density:'Tractable with an invertible map and tractable Jacobian determinant.',sampling:'Transform a sample from a simple base distribution.',tradeoff:'Invertibility and Jacobian constraints shape the architecture.',equation:'log p_X(x) = log p_Z(f⁻¹(x)) + log |det J_f⁻¹(x)|'},
 {name:'EBM (MLE)',area:'EBMs',objective:'Maximize likelihood of an unnormalized energy model.',density:'pθ(x) = exp(−Eθ(x)) / Zθ; Zθ is usually intractable.',sampling:'Often MCMC, for example Langevin dynamics.',tradeoff:'Negative-phase sampling may be slow or biased.',equation:'∇θ log pθ(x) = −∇θEθ(x) + E_pθ[∇θEθ(x′)]'},
 {name:'Score matching',area:'Score matching',objective:'Fit the gradient of log density, avoiding its normalizer.',density:'Learns a score; not directly a normalized likelihood.',sampling:'A learned score can drive Langevin sampling.',tradeoff:'Classical form involves divergence; DSM and SSM offer alternatives.',equation:'sθ(x) ≈ ∇x log p_data(x)'},
 {name:'Diffusion / score model',area:'Diffusion',objective:'Learn denoising or scores across noise levels.',density:'Likelihood treatment depends on the formulation.',sampling:'Iterative reverse diffusion or a probability-flow ODE.',tradeoff:'Sampling cost and quality depend on the solver and schedule.',equation:'x_t = √ᾱ_t x₀ + √(1 − ᾱ_t) ε,   ε ∼ N(0, I)'}
];
