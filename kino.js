(function () {
    'use strict';
    var mirror = 'https://video.blender.org/object-storage/web_videos/';
    var credit = 'Blender Foundation · Creative Commons Attribution';
    var films = [
        {id:'sintel',title:'Синтел',meta:'2010 · Фэнтези · Русские субтитры',kind:'movie',poster:'sintel.jpg',
         description:'Девушка отправляется на поиски потерянного дракона. ' + credit + '. Русские субтитры — участники Wikimedia Commons.',
         source:'https://durian.blender.org/download/',
         episodes:[{name:'Фильм',file:'sintel.mp4',captions:'sintel'}]},
        {id:'tears',title:'Слёзы стали',meta:'2012 · Фантастика · Английский звук',kind:'movie',poster:'tears.jpg',
         description:'Герои сражаются за Амстердам в мире машин. Оригинальная звуковая дорожка. ' + credit + '. Русская закадровая версия доступна через отдельный плеер RUTUBE.',
         source:'https://mango.blender.org/',
         episodes:[{name:'Оригинал',file:mirror+'8533ea43-4271-4a57-9694-e9d0b35e1aa1-360.mp4'},
                   {name:'Русская озвучка · RUTUBE',embed:'https://rutube.ru/play/embed/8d6739dcc90cc915e03253c34537fece/'}]},
        {id:'llama',title:'Каминандес',meta:'2013–2016 · Мини-сериал · Без реплик',kind:'series',poster:'llama3.jpg',
         description:'Приключения ламы Коро в Патагонии. ' + credit + '.',
         source:'https://studio.blender.org/films/caminandes-3/',
         episodes:[{name:'Серия 2',file:mirror+'fb70d459-48d2-4db5-adba-813c84f9200a-360.mp4'},
                   {name:'Серия 3',file:mirror+'23f3ef79-15dc-44c5-aa45-cf92e78a4509-360.mp4'}]},
        {id:'planet',title:'Наша планета',meta:'2019 · Документальный сериал · Netflix',kind:'series',poster:'planet.jpg',
         description:'Эпизод, который Netflix опубликовал бесплатно. Оригинальная дорожка. Русский дубляж для этого бесплатного выпуска не подтверждён.',
         source:'https://www.youtube.com/watch?v=GfO-3Oir-qM',
         episodes:[{name:'Одна планета',embed:'https://www.youtube-nocookie.com/embed/GfO-3Oir-qM?autoplay=1'},
                   {name:'От пустынь к лугам',embed:'https://www.youtube-nocookie.com/embed/XmtXC_n6X6Q?autoplay=1'}]}
    ];
    var filter='all', selected=null, episode=null, video=null, movieTimer=null, lastCard=null;
    function byId(id) { return document.getElementById(id); }
    function txt(node,value) { node.textContent=value; }
    function display(node,shown) { node.className=shown ? '' : 'hidden'; }
    function button(label,fn) {
        var node=document.createElement('button');
        node.type='button';
        txt(node,label);
        node.onclick=fn;
        return node;
    }
    function render() {
        var q=byId('query').value.toLowerCase().replace(/ё/g,'е');
        var cards=byId('cards');
        cards.innerHTML='';
        films.forEach(function (film) {
            if (filter!=='all' && filter!==film.kind) {return;}
            if ((film.title+' '+film.meta).toLowerCase().replace(/ё/g,'е').indexOf(q)===-1) {return;}
            var art=document.createElement('span'), poster=document.createElement('img');
            var title=document.createElement('span'), note=document.createElement('span');
            var card=button('',function(){lastCard=card;open(film);});
            card.className='card';art.className='card-art';title.className='card-title';note.className='card-note';
            poster.src=film.poster;poster.alt='';
            art.appendChild(poster);txt(title,film.title);txt(note,film.meta);
            card.appendChild(art);card.appendChild(title);card.appendChild(note);cards.appendChild(card);
        });
        display(byId('empty'),!cards.children.length);
    }
    function clearScreen() {
        if (movieTimer !== null) { window.clearTimeout(movieTimer); movieTimer=null; }
        if (video) {video.pause(); video=null;}
        byId('screen').innerHTML='';
        display(byId('pause'),false);
    }
    function choose(item) {
        clearScreen(); episode=item;
        txt(byId('play'),item.embed?'Открыть плеер':'Смотреть');
        txt(byId('feedback'),'');
        if (item.file) {
            video=document.createElement('video');
            var media=document.createElement('source'), caption=document.createElement('div');
            var cues=window.kinoCaptions && window.kinoCaptions[item.captions] || [];
            video.setAttribute('preload','none');video.setAttribute('controls','controls');
            media.setAttribute('src',item.file);media.setAttribute('type','video/mp4');
            caption.className='caption';
            video.appendChild(media);byId('screen').appendChild(video);byId('screen').appendChild(caption);
            video.onplaying=function(){txt(byId('feedback'),'Воспроизведение');byId('detail').setAttribute('data-state','playing');};
            video.onended=function(){txt(byId('feedback'),'Готово');};
            video.onerror=media.onerror=function(){txt(byId('feedback'),'Видео не загрузилось. Проверьте соединение или откройте источник.');};
            video.ontimeupdate=function(){
                var p=video.currentTime, message='', i;
                for(i=0;i<cues.length;i++){if(p>=cues[i][0] && p<cues[i][1]){message=cues[i][2];break;}}
                if(caption.textContent!==message){txt(caption,message);}
                if(p>=2){byId('detail').setAttribute('data-state','progress');}
            };
        }
    }
    function open(film) {
        selected=film;
        display(byId('library'),false); display(byId('detail'),true);
        txt(byId('title'),film.title);txt(byId('description'),film.description);byId('source').href=film.source;
        var episodes=byId('episodes');episodes.innerHTML='';
        if (film.episodes.length>1) {
            film.episodes.forEach(function (item) {
                episodes.appendChild(button(item.name,function(){choose(item);byId('play').focus();}));
            });
        }
        choose(film.episodes[0]);byId('play').focus();
    }
    function back() {
        clearScreen();selected=null;episode=null;
        display(byId('detail'),false);display(byId('library'),true);
        (lastCard || byId('tabs').children[0]).focus();
    }
    byId('play').onclick=function () {
        if (!episode) {return;}
        if (episode.embed) {
            clearScreen();
            var frame=document.createElement('iframe');
            frame.title=selected.title;frame.src=episode.embed;frame.setAttribute('allowfullscreen','allowfullscreen');
            byId('screen').appendChild(frame);
            txt(byId('feedback'),'Внешний плеер. Доступность зависит от браузера и региона.');
        } else if (video) {
            txt(byId('feedback'),'Загрузка…');
            display(byId('pause'),true);
            video.play();
            movieTimer=window.setTimeout(function(){
                if (video && !video.currentTime && video.readyState<2){txt(byId('feedback'),'Видео пока не открылось. Можно повторить или перейти к источнику.');}
            },12000);
        }
    };
    byId('pause').onclick=function(){if(video){video.pause();txt(byId('feedback'),'Пауза');}};
    byId('back').onclick=back;
    byId('find').onclick=function(){display(byId('search'),true);byId('query').focus();};
    byId('query').onkeyup=render;byId('query').oninput=render;
    var tabs=byId('tabs').children;
    Array.prototype.forEach.call(tabs,function(tab){
        if(!tab.getAttribute('data-filter')){return;}
        tab.onclick=function(){
            if(selected){back();}
            filter=tab.getAttribute('data-filter');
            byId('query').value='';display(byId('search'),false);
            Array.prototype.forEach.call(tabs,function(item){item.className=item===tab?'active':'';});
            render();tab.focus();
        };
    });
    function focusDirectional(controls,current,code) {
        var rect=current.getBoundingClientRect(), best=null, bestScore=Infinity;
        var x=(rect.left+rect.right)/2, y=(rect.top+rect.bottom)/2, vertical=code===38||code===40;
        controls.forEach(function(node){
            var target=node.getBoundingClientRect();
            var dx=(target.left+target.right)/2-x,dy=(target.top+target.bottom)/2-y;
            var primary=vertical?dy:dx, cross=vertical?dx:dy;
            if ((code===37||code===38)?primary>=-5:primary<=5){return;}
            var score=Math.abs(primary)+Math.abs(cross)*3;
            if(score<bestScore){bestScore=score;best=node;}
        });
        if(best){best.focus();}
    }
    document.onkeydown=function(event){
        event=event||window.event; var code=event.keyCode, active=document.activeElement;
        if((code===27||code===461||code===10009||code===8) && selected && active!==byId('query')){back();return false;}
        if(active===byId('query')){if(code!==13){return true;}var match=byId('cards').children[0];if(match){match.focus();}return false;}
        if(code===13 && active && active.onclick){active.onclick();return false;}
        if(code<37||code>40){return true;}
        var controls=Array.prototype.filter.call(document.querySelectorAll('button,a,input'),function(e){return e.offsetWidth>0 && e.offsetHeight>0;});
        if(!active || controls.indexOf(active)===-1){if(controls.length){controls[0].focus();}}
        else{focusDirectional(controls,active,code);}
        return false;
    };
    render();if(byId('cards').children.length){byId('cards').children[0].focus();}
}());
