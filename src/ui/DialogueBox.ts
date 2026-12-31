import { VoiceSynthEngine, planSpeech, type SpeechPlan } from '../audio/VoiceSynthEngine'
import type { DialogueSession } from '../dialogues/DialogueSession'
import { icon } from './HUDIcons'
import { portraitArt } from './Portrait'

const emotions={neutral:'en calma',angry:'furia',smug:'ironía',surprised:'sorpresa',happy:'alegría',tired:'cansancio'}

export class DialogueBox {
  private readonly voice=new VoiceSynthEngine()
  private readonly panel=document.getElementById('conversation')!
  private readonly art=document.getElementById('portrait')!
  private readonly title=document.getElementById('speaker')!
  private readonly subtitle=document.getElementById('subtitle')!
  private readonly button=document.getElementById('advance')!
  private readonly mute=document.getElementById('mute')!
  private plan?:SpeechPlan
  private cursor=0
  private muted=false
  private reading=false
  preview=false

  constructor(private story:DialogueSession,signal:AbortSignal){
    const listen=(id:string,fn:()=>void)=>{
      document.getElementById(id)!.addEventListener('click',()=>{
        fn()
        document.querySelector('canvas')?.focus()
      },{signal})
    }
    listen('advance',()=>this.advance())
    listen('replay',()=>this.show())
    listen('close-talk',()=>this.close())
    listen('mute',()=>{
      this.muted=!this.muted
      this.mute.setAttribute('aria-pressed',String(this.muted))
      this.mute.innerHTML=(this.muted?'Activar voz':'Silenciar voz')+icon(this.muted?'mute':'sound')
      if(this.reading && this.plan) this.voice.play(this.plan,!this.muted,this.voice.elapsed)
    })
  }

  bind(story:DialogueSession){
    this.close()
    this.story=story
  }

  private prompt(label:string,play=false){
    this.button.innerHTML='<span>'+label+'</span>'+icon(play?'play':'next')
    this.button.title=label+' · Intro'
  }

  show(preview=false){
    const current=this.story.current
    if(!current){this.close();return}
    this.preview=preview
    this.reading=!preview
    const {dialogue,node,index}=current
    const line=node.lines[index]
    this.panel.hidden=false
    this.panel.dataset.node=node.id
    this.panel.classList.remove('shake')
    this.title.textContent=dialogue.speaker
    this.art.dataset.emotion=line.emotion
    this.art.setAttribute('aria-label',dialogue.speaker+' · '+emotions[line.emotion])
    this.art.innerHTML=portraitArt(dialogue.portrait,line.emotion)
    this.cursor=0
    this.plan=planSpeech(line.text,dialogue.voice_profile)
    this.subtitle.textContent=preview?this.plan.text:''
    this.subtitle.setAttribute('aria-label',this.plan.text)
    this.prompt(preview?'Escuchar':'Completar',preview)
    if(!preview) this.voice.play(this.plan,!this.muted)
  }

  private reveal(){
    if(!this.plan || !this.story.current) return
    this.reading=false
    this.voice.stop()
    this.subtitle.textContent=this.plan.text
    const {index,node}=this.story.current
    this.prompt(index<node.lines.length-1?'Siguiente':node.trigger_event==='vane_enters'?'Continuar':'Terminar')
    if(node.auto_end && index===node.lines.length-1) this.advance()
  }

  advance(){
    if(this.preview) return this.show()
    if(this.reading) return this.reveal()
    this.story.advance()
    this.show()
  }

  tick(){
    if(!this.reading || !this.plan) return
    const elapsed=this.voice.elapsed
    const {text,cues,duration}=this.plan
    let end=0
    while(this.cursor<cues.length && cues[this.cursor].at<=elapsed){
      const cue=cues[this.cursor++]
      if(cue.shake){
        this.panel.classList.remove('shake')
        void this.panel.offsetWidth
        this.panel.classList.add('shake')
      }
      end=cue.end
    }
    if(end) this.subtitle.textContent=text.slice(0,end)
    if(elapsed>=duration) this.reveal()
  }

  close(){
    this.story.cancel()
    this.panel.hidden=true
    this.preview=this.reading=false
    this.voice.stop()
    this.plan=undefined
  }

  dispose(){this.close();this.voice.dispose()}
}
