import { gsap } from 'gsap';
import { TaskyGSAPAvatarRef, AvatarEmotion } from './TaskyGSAPAvatar';
import { avatarPresets } from './avatarPresets';

export class TaskyEventHandler {
  private avatar: TaskyGSAPAvatarRef;
  private currentSequence: gsap.core.Timeline | null = null;

  constructor(avatarInstance: TaskyGSAPAvatarRef) {
    this.avatar = avatarInstance;
    this.setupEventListeners();
  }

  private setupEventListeners() {
    // MCP Tool Events
    window.addEventListener('tasky:tool', (event) => {
      const { phase, name, args, error } = event.detail;

      switch (phase) {
        case 'start':
          this.handleToolStart(name, args);
          break;
        case 'done':
          this.avatar.setEmotion('happy');
          setTimeout(() => this.avatar.setEmotion('idle'), 2000);
          break;
        case 'error':
          this.handleToolError(name, args, error);
          break;
      }
    });

    // Task Events
    window.addEventListener('task:created', (event) => {
      this.playSequence('taskCreated', event.detail);
    });

    window.addEventListener('task:completed', (event) => {
      this.playSequence('taskCompleted', event.detail);
    });

    window.addEventListener('task:updated', (event) => {
      this.playSequence('taskUpdated', event.detail);
    });

    window.addEventListener('task:deleted', (event) => {
      this.playSequence('taskDeleted', event.detail);
    });

    // Voice Events
    window.addEventListener('voice:listening', () => {
      this.avatar.setEmotion('listening');
    });

    window.addEventListener('voice:processing', () => {
      this.avatar.setEmotion('thinking');
    });

    window.addEventListener('voice:speaking', (event) => {
      this.avatar.setEmotion('speaking');
      this.avatar.setAudioLevel(event.detail?.audioLevel || 0);
    });

    window.addEventListener('voice:idle', () => {
      this.avatar.setEmotion('idle');
    });

    // App lifecycle events
    window.addEventListener('app:startup', () => {
      this.playSequence('appStartup');
    });
  }

  private handleToolStart(toolName: string, _args: any) {
    const toolMappings: Record<string, AvatarEmotion> = {
      'tasky_create_task': 'focused',
      'tasky_update_task': 'focused',
      'tasky_execute_task': 'thinking',
      'tasky_delete_task': 'focused'
    };

    const emotion = toolMappings[toolName] || 'thinking';
    this.avatar.setEmotion(emotion);
  }

  private handleToolError(toolName: string, _args: any, error?: string) {
    this.playSequence('toolError', { toolName, error });
  }

  private async playSequence(sequenceName: string, data?: any) {
    this.currentSequence?.kill();

    const sequences: Record<string, () => gsap.core.Timeline> = {
      taskCreated: () => this.taskCreatedSequence(data),
      taskCompleted: () => this.taskCompletedSequence(data),
      taskUpdated: () => this.taskUpdatedSequence(data),
      taskDeleted: () => this.taskDeletedSequence(data),
      toolError: () => this.toolErrorSequence(data),
      appStartup: () => this.appStartupSequence()
    };

    const sequence = sequences[sequenceName];
    if (sequence) {
      this.currentSequence = sequence();
    }
  }

  private taskCreatedSequence(_task: any): gsap.core.Timeline {
    const tl = gsap.timeline();
    tl.call(() => this.avatar.setEmotion('excited'))
      .to({}, { duration: 1 })
      .call(() => this.avatar.setEmotion('happy'))
      .to({}, { duration: 2 })
      .call(() => this.avatar.setEmotion('idle'));
    return tl;
  }

  private taskCompletedSequence(_task: any): gsap.core.Timeline {
    const tl = gsap.timeline();
    tl.call(() => this.avatar.setEmotion('happy'))
      .call(() => {
        if (this.avatar.containerRef.current && this.avatar.avatarRef.current) {
          avatarPresets.celebrate(
            this.avatar.avatarRef.current,
            this.avatar.containerRef.current
          );
        }
      })
      .to({}, { duration: 4 })
      .call(() => this.avatar.setEmotion('idle'));
    return tl;
  }

  private taskUpdatedSequence(_task: any): gsap.core.Timeline {
    const tl = gsap.timeline();
    tl.call(() => this.avatar.setEmotion('focused'))
      .to({}, { duration: 2 })
      .call(() => this.avatar.setEmotion('idle'));
    return tl;
  }

  private taskDeletedSequence(_task: any): gsap.core.Timeline {
    const tl = gsap.timeline();
    tl.call(() => this.avatar.setEmotion('confused'))
      .to({}, { duration: 2 })
      .call(() => this.avatar.setEmotion('idle'));
    return tl;
  }

  private toolErrorSequence(_error: any): gsap.core.Timeline {
    const tl = gsap.timeline();
    tl.call(() => this.avatar.setEmotion('error'))
      .call(() => {
        if (this.avatar.avatarRef.current) {
          avatarPresets.error(this.avatar.avatarRef.current);
        }
      })
      .to({}, { duration: 2 })
      .call(() => this.avatar.setEmotion('confused'))
      .to({}, { duration: 2 })
      .call(() => this.avatar.setEmotion('idle'));
    return tl;
  }

  private appStartupSequence(): gsap.core.Timeline {
    const tl = gsap.timeline();
    tl.call(() => this.avatar.setEmotion('sleeping'))
      .to({}, { duration: 1 })
      .call(() => {
        if (this.avatar.avatarRef.current) {
          avatarPresets.wakeUp(this.avatar.avatarRef.current);
        }
      })
      .call(() => this.avatar.setEmotion('idle'))
      .to({}, { duration: 2 });
    return tl;
  }

  public destroy() {
    this.currentSequence?.kill();
  }
}
