$(function() {
    revealTextAction();
    compareSliderAction();
    visualRippleAction();
    visualStickyTop();
    detailImgAction();
    companyTeamAction();
    strengthWaveAction();
    strengthTouchAction();
    growthDotAction();
    articleControlAction();
    /* [S] 2026-12-11_퍼블 : 추가 */
    portfolioSliderAction();
    portfolioBackAction();
    inquiryFilterAction();
    inquiryModalAction();
    inquiryWriteAction();
    inquiryTermsAction();
    contactFormAction();
    aniThirdAction();
    /* [E] 2026-12-11_퍼블 : 추가 */
});

/* .strength-icon-03: 03번 카드에 마우스를 올린 동안 선의 가장 높은 지점(마루)이 오른쪽 → 왼쪽으로 이동 (마우스 환경 PC 1280px 이상, 1279px 이하는 strengthTouchAction 의 strengthOn·strengthOff)
   원래 곡선의 오르막(riseStart~riseEnd)과 같은 폭·높이의 cos 물결을 왼쪽으로 밀며 그림 → 고점·저점에서 hold 만큼 짧게 이어진 뒤 꺾임
   mix(0 원래 모양 ~ 1 물결)로 두 모양을 섞어 부드럽게 시작하고, 마우스를 떼면 원래 d 로 복원
   - 조정값: duration(물결 한 개가 지나가는 시간, 초), mixSpeed(원래 모양 ↔ 물결 전환 빠르기), hold(고점·저점의 평평한 길이, 0 이면 바로 꺾임) */
function strengthWaveAction(){
    const $icon = $(".strength-icon-03"),
        $item = $icon.closest(".strength-item"),
        mq = window.matchMedia("(min-width:1280px) and (hover:hover)"),
        mqReduce = window.matchMedia("(prefers-reduced-motion:reduce)"),
        duration = 1.5,
        mixSpeed = 5,
        hold = 3,
        riseStart = 18.2468,
        riseEnd = 63.6085,
        count = 100;

    if(!$icon.length) return;

    /* 선마다 가로로 같은 간격(count 등분)의 높이(y) 목록을 만듦 */
    const lines = $icon.find(".line").map(function(i, el){
        const len = el.getTotalLength(),
            start = el.getPointAtLength(0).x,
            width = el.getPointAtLength(len).x - start,
            heights = [];
        let pos = 0;

        for(let j = 0; j <= count; j++){
            while(pos < len && el.getPointAtLength(pos).x < start + width * j / count) pos += 0.2;
            heights.push(el.getPointAtLength(pos).y);
        }

        return {el:el, d:el.getAttribute("d"), start:start, width:width, heights:heights};
    }).get();

    /* 가로 위치 x 의 물결 높이: progress 0 일 때 riseStart 가 저점(heights 처음 값), riseEnd 가 고점(heights 마지막 값) */
    function waveHeight(heights, x){
        const low = heights[0],
            high = heights[count],
            rise = riseEnd - riseStart,
            half = rise + hold,
            period = half * 2,
            pos = ((x - riseStart + progress * period) % period + period) % period,
            isFall = pos >= half,
            rate = Math.min((isFall ? pos - half : pos) / rise, 1),
            ease = (1 - Math.cos(rate * Math.PI)) / 2;

        return isFall ? high + (low - high) * ease : low + (high - low) * ease;
    }

    let hover = false, mix = 0, progress = 0, lastTime = null, rafId = null;

    function waveUpdate(now){
        const delta = lastTime === null ? 0 : Math.min((now - lastTime) / 1000, 0.1);

        lastTime = now;
        progress = (progress + delta / duration) % 1;
        mix += ((hover ? 1 : 0) - mix) * Math.min(delta * mixSpeed, 1);

        if(!hover && mix < 0.005){
            lines.forEach(function(line){
                line.el.setAttribute("d", line.d);
            });
            mix = 0;
            progress = 0;
            lastTime = null;
            rafId = null;
            return;
        }

        lines.forEach(function(line){
            let d = "";

            for(let j = 0; j <= count; j++){
                const x = line.start + line.width * j / count,
                    y = line.heights[j] + (waveHeight(line.heights, x) - line.heights[j]) * mix;

                d += (j ? "L" : "M") + x.toFixed(2) + " " + y.toFixed(2);
            }

            line.el.setAttribute("d", d);
        });

        rafId = requestAnimationFrame(waveUpdate);
    }

    $item.on("mouseenter strengthOn", function(e){
        if((e.type === "mouseenter" && !mq.matches) || mqReduce.matches) return;

        hover = true;
        if(!rafId) rafId = requestAnimationFrame(waveUpdate);
    }).on("mouseleave strengthOff", function(){
        hover = false;
    });
}

/* .detail-item, .team-area, .growth-list, .synergy-area: 화면 아래에서 1/3 지점에 닿으면 .active → .detail-item 은 1279px 이하에서 이미지 영역 0 → 150x110, .team-area·.growth-list·.synergy-area 는 아래에서 올라옴 (sub.css)
   rootMargin 하단 -33.333% → 화면 아래 1/3 을 제외한 영역과 겹칠 때 감지, 다시 그 아래로 내려가면 처음 상태로 되돌림 */
function detailImgAction(){
    const $items = $(".detail-item, .team-area, .growth-list, .synergy-area");

    if(!$items.length) return;

    if(!("IntersectionObserver" in window)){
        $items.addClass("active");
        return;
    }

    const observer = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
            if(entry.isIntersecting){
                $(entry.target).addClass("active");
            }else if(entry.boundingClientRect.top > entry.rootBounds.bottom){
                $(entry.target).removeClass("active");
            }
        });
    }, {rootMargin:"0px 0px -33.333% 0px"});

    $items.each(function(){
        observer.observe(this);
    });
}

/* sect-studio-visual · sect-company-visual · sect-case-brand(portfolio_view_02) sticky 기준점: 섹션이 화면보다 높으면 top 을 (화면높이 - 섹션높이)로 올려 - 2026-12-11_퍼블 : 수정
   섹션 바닥까지 스크롤된 뒤 고정 → 다음 섹션이 그 위로 덮으며 올라옴 */
function visualStickyTop(){
    const $sect = $(".sect-studio-visual, .sect-company-visual, .sect-case-brand"); /* 2026-12-11_퍼블 : 수정 */

    if(!$sect.length) return;

    function topUpdate(){
        $sect[0].style.setProperty("--visual-top", Math.min(0, window.innerHeight - $sect.outerHeight()) + "px");
    }

    $(window).on("resize load", topUpdate);
    topUpdate();
}

/* sect-studio-visual 이미지: jquery.ripples 물결 효과
   - 플러그인 기본 마우스 처리는 이동/클릭 세기가 0.01/0.14로 고정돼 있어 interactive:false 로 끄고,
     같은 방식(pageX/Y - offset)으로 직접 drop 을 호출해 세기를 조정
   - 조정값: perturbance(굴절 강도), dropRadius(물방울 크기), moveStrength(이동 시 세기), clickStrength(클릭 시 세기), resolution(물결 해상도)
   - WebGL 미지원 브라우저에서는 플러그인이 에러를 내므로 try/catch 로 건너뛰고 배경 이미지만 표시 */
function visualRippleAction(){
    const $imgs = $(".sect-studio-visual .ripple-img"),
        dropRadius = 20,
        moveStrength = 0.005,
        clickStrength = 0.2;

    if(!$imgs.length || !$.fn.ripples) return;

    try {
        $imgs.ripples({
            resolution:256,
            perturbance:0.025,
            dropRadius:dropRadius,
            interactive:false
        });
    } catch(e) {
        return;
    }

    function dropAt($el, pointer, radius, strength){
        const offset = $el.offset();

        $el.ripples("drop", pointer.pageX - offset.left, pointer.pageY - offset.top, radius, strength);
    }

    $imgs.on("mousemove", function(e){
        dropAt($(this), e, dropRadius, moveStrength);
    }).on("mousedown", function(e){
        dropAt($(this), e, dropRadius * 1.5, clickStrength);
    }).on("touchmove touchstart", function(e){
        const $el = $(this),
            touches = e.originalEvent.changedTouches;

        for(let i = 0; i < touches.length; i++){
            dropAt($el, touches[i], dropRadius, moveStrength);
        }
    });
}

/* .reveal-area: 화면에 보이면 .on → 마스크 안 텍스트가 아래에서 올라옴, 화면 아래로 벗어나면 처음 상태로 되돌림 */
function revealTextAction(){
    const $areas = $(".reveal-area");

    if(!$areas.length) return;

    if(!("IntersectionObserver" in window)){
        $areas.addClass("on");
        return;
    }

    const observer = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
            if(entry.isIntersecting){
                $(entry.target).addClass("on");
            }else if(entry.boundingClientRect.top > 0){
                $(entry.target).removeClass("on");
            }
        });
    }, {threshold:0.2});

    $areas.each(function(){
        observer.observe(this);
    });
}

/* .compare-slider: 드래그(마우스·터치) 또는 키보드 좌우 방향키로 보정 전/후 경계(--pos)를 이동 */
function compareSliderAction(){
    $(".compare-slider").each(function(){
        const $slider = $(this),
            $bar = $slider.find(".compare-bar");
        let dragging = false;

        function posSet(rate){
            const pos = Math.min(Math.max(rate, 0), 100);

            $slider[0].style.setProperty("--pos", pos + "%");
            $bar.attr("aria-valuenow", Math.round(pos));
        }

        function posFromEvent(e){
            const rect = $slider[0].getBoundingClientRect();

            posSet((e.clientX - rect.left) / rect.width * 100);
        }

        $slider.on("pointerdown", function(e){
            dragging = true;
            this.setPointerCapture(e.originalEvent.pointerId);
            posFromEvent(e.originalEvent);
        }).on("pointermove", function(e){
            if(dragging) posFromEvent(e.originalEvent);
        }).on("pointerup pointercancel", function(){
            dragging = false;
        });

        $bar.on("keydown", function(e){
            const now = Number($bar.attr("aria-valuenow"));

            if(e.key === "ArrowLeft" || e.key === "ArrowRight"){
                e.preventDefault();
                posSet(now + (e.key === "ArrowLeft" ? -5 : 5));
            }
        });
    });
}

/* sect-company-team: 팀 슬라이드(Swiper 4.0.7) ↔ 하단 탭 연동
   - 섹션이 상단에 걸리면 고정(sub.css sticky) → 휠·스와이프 한 번에 팀 1개씩 가로로 이동, 마지막 팀까지 이동하면 고정 해제
   - 1279px 이하: 활성 탭이 보이도록 탭 목록을 가로로 이동, 팀 영역이 화면 높이에 다 들어오지 않으면(가로 모드 휴대폰 등) 고정 없이 탭 클릭·스와이프로 전환
   - 조정값: scrollRate(팀 1개에 해당하는 스크롤 길이, 화면 높이 대비 비율), stepDelay(다음 팀을 넘길 수 있을 때까지의 시간, ms) */
function companyTeamAction(){
    const $sect = $(".sect-company-team"),
        $inner = $sect.find("> .inner"),
        $team = $sect.find(".team-area"),
        $slider = $(".team-slider"),
        $list = $(".team-tab-list"),
        $btns = $list.find(".team-tab-btn"),
        mq = window.matchMedia("(min-width:1280px)"),
        mqMo = window.matchMedia("(max-width:767px)"),
        $screen = $('<div aria-hidden="true" style="position:fixed; top:0; left:0; width:0; height:100svh; visibility:hidden; pointer-events:none;"></div>'),
        scrollRate = 0.8,
        stepDelay = 450,
        last = $btns.length - 1;
    let pinned = false, pinTop = 0, distance = 0, tabIdx = 0, prevTop = $(window).scrollTop(), lockTime = 0, wheelTime = 0, wheelDelta = 0, exitDir = 0, moveLimit = 0, isTouch = false, touch = null;

    if(!$slider.length || typeof Swiper === "undefined") return;

    function tabUpdate(idx){
        if(idx === tabIdx) return;

        tabIdx = idx;
        $list[0].style.setProperty("--tab-idx", idx);
        $btns.removeClass("on").attr("aria-pressed", false);

        const $btn = $btns.eq(idx).addClass("on").attr("aria-pressed", true);

        $list.stop().animate({scrollLeft:$btn[0].getBoundingClientRect().left - $list[0].getBoundingClientRect().left + $list.scrollLeft()}, 300);
    }

    /* 팀 사이 간격: 정지 상태에서 옆 팀이 보이지 않도록 슬라이더 바깥 여백보다 넓게 (1920px 보다 넓은 화면) */
    function slideGap(){
        return Math.max(300, Math.ceil($slider.offset().left) + 20);
    }

    const teamSwiper = new Swiper($slider[0], {
        speed:600,
        spaceBetween:slideGap(),
        breakpoints:{
            1279:{spaceBetween:80}
        },
        on:{
            slideChange:function(){
                tabUpdate(this.activeIndex);
            }
        }
    });

    /* 고정이 시작되는 스크롤 위치 */
    function pinStart(){
        return $sect.offset().top + parseFloat($sect.css("padding-top")) - pinTop;
    }

    /* 팀 순번에 해당하는 스크롤 위치 */
    function stepTop(idx){
        return Math.round(pinStart() + distance * idx / last);
    }

    function scrollMove(top, isNow){
        if(lenis){
            lenis.scrollTo(top, isNow ? {immediate:true, force:true} : {duration:0.4, lock:true});
        } else {
            window.scrollTo(0, top);
        }
    }

    /* 팀 idx 로 슬라이드와 스크롤을 함께 이동 */
    function stepMove(idx){
        lockTime = performance.now() + stepDelay;
        teamSwiper.slideTo(idx);
        scrollMove(stepTop(idx));
    }

    /* 터치 관성 스크롤을 잠시 멈춤 */
    function touchScrollStop(){
        document.documentElement.style.overflow = "hidden";
        setTimeout(function(){
            document.documentElement.style.overflow = "";
        }, stepDelay);
    }

    /* 스크롤 위치에 해당하는 팀으로 슬라이드 이동, 휠·터치로 고정 구간에 들어올 때는 관성으로 팀을 건너뛰지 않도록 시작(끝) 위치에 맞춤 */
    function scrollUpdate(){
        if(!pinned) return;

        const start = stepTop(0),
            end = stepTop(last),
            now = performance.now();
        let top = $(window).scrollTop();

        if(now > lockTime && now < moveLimit){
            const isDown = prevTop < start - 1 && top >= start - 1,
                isUp = prevTop > end + 1 && top <= end + 1;

            if(isDown || isUp){
                top = isDown ? start : end;
                lockTime = now + stepDelay;
                exitDir = 0;
                prevTop = top;
                if(isTouch) touchScrollStop();
                scrollMove(top, true);
            }
        }
        prevTop = top;
        /* 고정이 시작되면 제목을 숨기고, 위로 벗어나면 다시 표시 (sub.css) */
        $sect.toggleClass("on", top >= start - 1);

        /* 휠·스와이프·탭으로 이동 중에는 슬라이드가 이미 움직이고 있으므로 스크롤 위치를 반영하지 않음 */
        if(now < lockTime) return;

        const idx = Math.round(Math.min(Math.max((top - start) / distance, 0), 1) * last);

        if(idx !== teamSwiper.activeIndex) teamSwiper.slideTo(idx);
    }

    /* 고정 구간의 휠: 한 번에 팀 1개씩만 이동 (이동 중이거나 트랙패드 관성으로 줄어드는 휠은 무시), 처음·마지막 팀에서는 원래 세로 스크롤 */
    function wheelStep(e){
        if(!pinned || e.ctrlKey || !e.deltaY) return;

        const now = performance.now(),
            dir = e.deltaY > 0 ? 1 : -1,
            delta = Math.abs(e.deltaY),
            isNew = now - wheelTime > 80 || delta >= Math.max(wheelDelta, 4),
            top = $(window).scrollTop(),
            idx = teamSwiper.activeIndex + dir;

        wheelTime = now;
        wheelDelta = delta;
        moveLimit = now + 1500;
        isTouch = false;
        scrollUpdate();

        if(top < stepTop(0) - 1 || top > stepTop(last) + 1) return;
        if(now > lockTime && exitDir === dir && (idx < 0 || idx > last)) return;

        if(now > lockTime && isNew){
            exitDir = 0;
            if(idx < 0 || idx > last){
                exitDir = dir;
                return;
            }
            stepMove(idx);
        }
        e.preventDefault();
        e.stopPropagation();
    }

    function touchStart(e){
        touch = e.touches.length === 1 ? {x:e.touches[0].clientX, y:e.touches[0].clientY, mode:"", done:false} : null;
    }

    /* 고정 구간의 터치: 위·왼쪽 스와이프는 다음 팀, 아래·오른쪽 스와이프는 이전 팀으로 한 번에 1개씩만 이동, 처음·마지막 팀에서는 원래 세로 스크롤 */
    function touchStep(e){
        if(!pinned || !touch) return;

        const now = performance.now(),
            moveX = e.touches[0].clientX - touch.x,
            moveY = e.touches[0].clientY - touch.y,
            isX = Math.abs(moveX) > Math.abs(moveY),
            move = isX ? moveX : moveY,
            dir = move < 0 ? 1 : -1,
            idx = teamSwiper.activeIndex + dir;

        if(!move) return;

        moveLimit = now + 3000;
        isTouch = true;

        /* 스와이프를 시작할 때 팀 이동(step)인지 원래 스크롤(scroll)인지 한 번만 판단 */
        if(!touch.mode){
            const top = $(window).scrollTop(),
                isIn = top >= stepTop(0) - 1 && top <= stepTop(last) + 1,
                isList = isX && $(e.target).closest($list).length,
                isEdge = idx < 0 || idx > last;

            touch.mode = e.touches.length > 1 || !isIn || isList || (isEdge && now > lockTime) ? "scroll" : "step";
        }
        if(touch.mode === "scroll" || !e.cancelable) return;

        e.preventDefault();
        e.stopPropagation();

        if(!touch.done && now > lockTime && Math.abs(move) > 24 && idx >= 0 && idx <= last){
            touch.done = true;
            stepMove(idx);
        }
    }

    /* 고정 위치·길이 계산: 팀 영역의 하단 탭이 화면 하단에 붙도록 고정 */
    function pinUpdate(){
        if(mq.matches && teamSwiper.params.spaceBetween !== slideGap()){
            teamSwiper.params.spaceBetween = teamSwiper.originalParams.spaceBetween = slideGap();
            teamSwiper.update();
            teamSwiper.slideTo(tabIdx, 0);
        }

        /* 모바일 주소창이 접히고 펼쳐져도 값이 바뀌지 않도록 100svh 높이를 기준으로 함 */
        const winH = $screen.outerHeight() || window.innerHeight,
            headerH = $(".header").outerHeight(),
            fitH = 530;

        $sect.addClass("active");
        $sect[0].style.setProperty("--team-fit", 1);
        $sect[0].style.setProperty("--team-height", "0px");

        /* 767px 이하: 화면보다 길면 여백·이미지(합계 fitH)를 줄여 한 화면에 맞춤 */
        if(mqMo.matches){
            const fit = (winH - headerH - ($team.outerHeight() - fitH)) / fitH;

            $sect[0].style.setProperty("--team-fit", Math.min(Math.max(fit, 0.3), 1));
        }

        pinned = mq.matches || $team.outerHeight() <= winH - headerH + 1;
        teamSwiper.allowTouchMove = !pinned;
        $sect.toggleClass("active", pinned);

        if(!pinned){
            $sect.removeClass("on");
            return;
        }

        /* 화면보다 짧으면 헤더 아래 높이를 채워 탭 목록을 화면 하단에 붙임 */
        $sect[0].style.setProperty("--team-height", winH - headerH + "px");

        const teamH = $team.outerHeight();

        pinTop = Math.min(Math.max((winH - teamH) / 2, headerH), winH - teamH) - ($inner.outerHeight() - teamH);
        distance = winH * scrollRate * last;
        $sect[0].style.setProperty("--team-top", pinTop + "px");
        $sect[0].style.setProperty("--team-distance", distance + "px");
        scrollUpdate();
    }

    $btns.on("click", function(){
        const idx = $btns.index(this);

        if(!pinned){
            teamSwiper.slideTo(idx);
            return;
        }

        stepMove(idx);
    });

    /* 클릭·스크롤바 조작(맨 위로 버튼 등)은 휠·터치 진입 처리에서 제외 */
    window.addEventListener("pointerdown", function(){
        moveLimit = 0;
    });
    window.addEventListener("wheel", wheelStep, {passive:false, capture:true});
    window.addEventListener("touchstart", touchStart, {passive:true, capture:true});
    window.addEventListener("touchmove", touchStep, {passive:false, capture:true});
    $screen.appendTo("body");
    $(window).on("scroll", scrollUpdate).on("resize load", pinUpdate);
    pinUpdate();
}

/* .growth-item .icon-dot: 동작 줄이기 설정에서는 점을 처음 위치에 멈춤 */
function growthDotAction(){
    if(!window.matchMedia("(prefers-reduced-motion:reduce)").matches) return;

    $(".growth-item .icon-dot").each(function(){
        this.setCurrentTime(0);
        this.pauseAnimations();
    });
}

/* .strength-item: 1279px 이하에서 터치하거나 마우스를 올린 카드에 .active → PC hover 와 같은 효과 (sub.css)
   터치는 다른 카드나 카드 바깥을 터치할 때까지 유지, 마우스는 벗어나면 해제 */
function strengthTouchAction(){
    const $items = $(".strength-item"),
        mq = window.matchMedia("(max-width:1279px)");

    if(!$items.length) return;

    function activeSet($item){
        $items.not($item).filter(".active").removeClass("active").trigger("strengthOff");
        if($item.length && !$item.hasClass("active")) $item.addClass("active").trigger("strengthOn");
    }

    document.addEventListener("touchstart", function(e){
        if(mq.matches) activeSet($(e.target).closest(".strength-item"));
    }, {passive:true});

    $items.on("pointerenter", function(e){
        if(mq.matches && e.originalEvent.pointerType === "mouse") activeSet($(this));
    }).on("pointerleave", function(e){
        if(e.originalEvent.pointerType === "mouse") activeSet($());
    });

    mq.addEventListener("change", function(){
        activeSet($());
    });
}

/* .article-control (marketing_01): 스크롤 위치에 맞춰 목차 활성(.on)·쪽수·읽기 진행률을 갱신, 목차를 누르면 해당 ISSUE 로 이동
   - 활성 기준선: 화면 높이의 40% 지점을 지난 마지막 ISSUE
   - 진행률: 본문 시작이 화면 맨 위에 닿을 때 0%, 본문 끝이 화면 맨 아래에 닿을 때 100%
   - 1279px 이하: 화면 하단 고정 바, .btn-contents 로 목록을 펼치고(.open) dim·목차 클릭·Esc 로 닫음 */
function articleControlAction(){
    const $control = $(".article-control"),
        $cont = $(".article-cont"),
        $issues = $(".sect-issue"),
        $btn = $control.find(".btn-contents"),
        $items = $control.find(".contents-item"),
        $page = $control.find(".page-now"),
        $per = $control.find(".reading-tit .per"),
        $progress = $control.find(".reading-bar"),
        $bar = $progress.find(".bar"),
        mq = window.matchMedia("(max-width:1279px)");
    let nowIndex = 0,
        btnRotate = 180;

    if(!$control.length) return;

    function scrollMove(top, duration){
        if(lenis){
            lenis.scrollTo(top, {duration:duration});
        } else {
            $("html, body").stop().animate({scrollTop:top}, duration * 1000);
        }
    }

    function activeSet(index){
        if(index === nowIndex) return;

        const $item = $items.eq(index);

        nowIndex = index;
        $items.removeClass("on").find("a").removeAttr("aria-current");
        $item.addClass("on").find("a").attr("aria-current", "true");
        $page.text("0" + (index + 1));
    }

    /* 1279px 이하 하단 바: 목록 펼침(.open) / 닫힘
       - 버튼은 열릴 때 시계 방향(+180), 닫힐 때 반시계 방향(-180)으로 돎 */
    function listToggle(isOpen){
        if(isOpen === $control.hasClass("open")) return;

        btnRotate += isOpen ? 180 : -180;
        $btn.css("--rot", btnRotate + "deg");
        $control.toggleClass("open", isOpen);
        $btn.attr({"aria-expanded":isOpen, "aria-label":isOpen ? "목차 닫기" : "목차 열기"});
    }

    function controlUpdate(){
        const winTop = $(window).scrollTop(),
            winH = window.innerHeight,
            rate = Math.min(Math.max((winTop - $cont.offset().top) / Math.max($cont.outerHeight() - winH, 1), 0), 1),
            per = Math.round(rate * 100);
        let index = 0;

        $issues.each(function(i){
            if($(this).offset().top <= winTop + winH * 0.4) index = i;
        });

        activeSet(index);
        $bar.css("transform", "scaleX(" + rate + ")");
        $per.text(per + "%");
        $progress.attr("aria-valuenow", per);
    }

    $(".contents-link, .insights-link").on("click", function(e){
        const $target = $($(this).attr("href"));

        if(!$target.length) return;

        e.preventDefault();
        listToggle(false);
        scrollMove(Math.round($target.find(".issue-tit-area").offset().top - 100), 1);
    });

    $btn.on("click", function(){
        listToggle(!$control.hasClass("open"));
    });

    $control.find(".article-dim").on("click", function(){
        listToggle(false);
    });

    $(document).on("keydown", function(e){
        if(e.key === "Escape" && $control.hasClass("open")) listToggle(false);
    });

    $(".btn-article-top").on("click", function(){
        scrollMove(0, 0.8);
    });

    $(window).on("scroll resize load", controlUpdate);
    mq.addEventListener("change", function(){
        nowIndex = -1;
        listToggle(false);
        controlUpdate();
    });
    controlUpdate();
}

/* [S] 2026-12-11_퍼블 : 추가 */
/* sect-portfolio-visual: 썸네일 슬라이드(Swiper 4.0.7, 가운데 정렬) + 세로 스크롤 → 가로 이동
   - 슬라이드 영역 세로 중심이 화면 세로 중심에 오면 섹션이 고정(sub.css sticky, top = --pin-top)
     고정된 동안 내린 세로 스크롤 양만큼 슬라이드가 가로로 이동(startIdx → 마지막 장), 마지막 장까지 이동하면 고정이 풀리고 세로 스크롤(footer)로 이어짐
     고정 구간 길이(--pin-dist) = 가로 이동 거리 x scrollRate → main 아래 여백으로 확보
   - 좌우 드래그(마우스·터치)는 Swiper 기본 동작. 고정 구간에서 드래그로 넘기면 스크롤 위치를 그 장에 맞춰 옮김
   - 슬라이드마다 가운데 슬라이드와의 거리(|progress|)를 --p 로 넣음 → sub.css 에서 세로 물결 위치 계산
   - 페이지 바: 현재 위치를 0~1 비율(--rate)로 넣음 (스크롤 중에는 연속값)
   - 조정값: startIdx(처음 가운데 카드, 0 = 첫 번째 DAYBEAU CLINIC), scrollRate(가로 1px 이동에 필요한 세로 스크롤 양) */
function portfolioSliderAction(){
    const $sect = $(".sect-portfolio-visual"),
        $main = $sect.closest(".container"),
        $slider = $sect.find(".portfolio-slider"),
        $progress = $sect.find(".portfolio-progress"),
        startIdx = 0,
        scrollRate = 0.5;
    let pinStart = 0, distance = 0, isDrag = false, isMove = false, isSyncing = false;

    if(!$slider.length) return;
    /* Swiper 를 불러오지 못한 경우에도 카드는 보이도록 (sub.css: .on 전에는 투명) */
    if(typeof Swiper === "undefined"){
        $slider.addClass("on");
        return;
    }

    const total = $slider.find(".swiper-slide").length,
        first = Math.min(startIdx, total - 1),
        last = total - 1;

    function waveUpdate(swiper){
        for(let i = 0; i < swiper.slides.length; i++){
            swiper.slides[i].style.setProperty("--p", Math.abs(swiper.slides[i].progress || 0).toFixed(3));
        }
    }

    function progressUpdate(pos){
        if($progress.length) $progress[0].style.setProperty("--rate", last > 0 ? pos / last : 0);
    }

    const portfolioSwiper = new Swiper($slider[0], {
        slidesPerView:"auto",
        centeredSlides:true,
        initialSlide:first,
        speed:600,
        watchSlidesProgress:true,
        on:{
            progress:function(){
                waveUpdate(this);
            },
            setTransition:function(duration){
                this.slides.transition(duration);
            },
            slideChange:function(){
                if(isDrag || isMove) progressUpdate(this.activeIndex);
            },
            /* 실제로 끌었을 때만 드래그로 봄 (탭만 하고 떼면 이동 애니메이션이 없어 transitionEnd 가 오지 않으므로 touchStart 로 판단하지 않음) */
            sliderMove:function(){
                isDrag = true;
                activeClear();
                pressClear();
            },
            transitionEnd:function(){
                if(isDrag || isMove) dragSync();
                isDrag = false;
                isMove = false;
            }
        }
    });

    /* 카드 넓어짐 + 가운데로 이동: main.portfolio-hover-wide 페이지에서 카드에 .active → 정방형으로 넓어짐 (sub.css), 그 카드를 화면 가운데로 이동
       - 마우스 환경: 카드에 올리는 순간 바로 넓어짐. 그 카드에 hoverDelay 동안 머물면 가운데로 이동 (스쳐 지나가는 카드는 넓어졌다 돌아올 뿐 슬라이드는 움직이지 않음)
         이동하는 동안은 그 카드를 넓힌 채 고정(마우스 아래로 다른 카드가 지나가도 무시), 이동이 끝난 뒤 마우스를 실제로 움직였을 때만 다른 카드로 바뀜
         카드 사이 빈 곳이나 슬라이드 영역 밖으로 나가면 닫힘
       - 터치 환경(hover:none): 카드를 탭하면 넓어지며 바로 가운데로 이동. 넓어진 카드를 다시 탭하면 상세 페이지로 이동, 카드 밖을 탭하면 닫힘, 다른 카드를 탭하면 그 카드로 바뀜 (드래그 뒤의 클릭은 Swiper 가 막음)
       - 가운데 이동 시간 focusSpeed = 넓어지는 시간(sub.css 0.4s)과 같게 → 두 움직임이 함께 끝남 (스크롤·드래그 이동 속도 600 은 그대로)
       - 슬라이드가 드래그·스크롤로 움직이면 닫힘 → 넓어진 폭 때문에 위치가 어긋나지 않음
       - 가운데로 옮긴 뒤 고정 구간 안이면 스크롤 위치를 그 장에 맞춤(dragSync) → 이어서 스크롤해도 튀지 않음 */
    const mqTouch = window.matchMedia("(hover:none)"),
        useWide = $main.hasClass("portfolio-hover-wide"),
        hoverDelay = 200,
        focusSpeed = 400;
    let hoverTimer = null, mouseX = null, mouseY = null;

    function activeClear(){
        $slider.find(".portfolio-link.active").removeClass("active");
    }

    function cardOpen(link){
        if($(link).hasClass("active")) return;
        activeClear();
        $(link).addClass("active");
    }

    function cardCenter(link){
        const idx = $(link).closest(".swiper-slide").index();

        isMove = true;
        portfolioSwiper.slideTo(idx, focusSpeed);
        /* 이미 가운데에 있으면 이동 애니메이션이 없어 transitionEnd 가 오지 않음 → 바로 끝냄 */
        if(!portfolioSwiper.animating){
            isMove = false;
            dragSync();
        }
    }

    function hoverCancel(){
        clearTimeout(hoverTimer);
        hoverTimer = null;
    }

    if(useWide){
        /* 터치: 첫 탭은 링크 이동을 막고 카드만 넓힘 → 넓어진(.active) 카드를 다시 탭하면 상세 페이지로 이동 */
        $slider.on("click", ".portfolio-link", function(e){
            if(!mqTouch.matches || $(this).hasClass("active")) return;

            e.preventDefault();
            cardOpen(this);
            cardCenter(this);
        });
        $(document).on("click", function(e){
            if(mqTouch.matches && !$(e.target).closest(".portfolio-slider .portfolio-link").length) activeClear();
        });

        $slider.on("mousemove", function(e){
            if(mqTouch.matches) return;
            /* 카드가 마우스 아래로 지나가며 생기는 이벤트(좌표 그대로)는 무시, 실제로 움직였을 때만 */
            if(e.clientX === mouseX && e.clientY === mouseY) return;
            mouseX = e.clientX;
            mouseY = e.clientY;
            if(isMove || isDrag) return;

            const link = $(e.target).closest(".portfolio-link")[0];

            if(!link){
                hoverCancel();
                activeClear();
                return;
            }
            if($(link).hasClass("active")) return;

            hoverCancel();
            cardOpen(link);
            hoverTimer = setTimeout(function(){
                hoverTimer = null;
                if($(link).hasClass("active")) cardCenter(link);
            }, hoverDelay);
        });
        $slider.on("mouseleave", function(){
            if(mqTouch.matches) return;
            hoverCancel();
            mouseX = mouseY = null;
            activeClear();
        });
    }

    /* 터치 누름 효과(1279px 이하): 카드를 누르면 PC 마우스 오버처럼 위로 올라옴(.is-press, sub.css)
       - 손을 떼면 올라오는 움직임(0.3초)이 끝난 뒤 내려옴, 좌우로 끌기 시작하면 바로 내려옴(sliderMove)
       - 카드 넓어짐(portfolio-hover-wide)이 켜진 페이지는 그 효과(.active)를 쓰므로 제외 */
    const mqPress = window.matchMedia("(max-width:1279px)"),
        pressTime = 300;
    let pressTimer = null;

    function pressClear(){
        clearTimeout(pressTimer);
        pressTimer = null;
        $slider.find(".portfolio-link.is-press").removeClass("is-press");
    }

    if(!useWide){
        $slider.on("touchstart", ".portfolio-link", function(){
            if(!mqPress.matches) return;
            pressClear();
            $(this).addClass("is-press");
        }).on("touchend touchcancel", function(){
            clearTimeout(pressTimer);
            pressTimer = setTimeout(pressClear, pressTime);
        });
        /* 상세로 갔다가 뒤로 가기로 돌아왔을 때(페이지 보관 복원) 올라간 채로 남지 않게 */
        $(window).on("pageshow", pressClear);
    }

    /* 순번(소수 포함)에 해당하는 Swiper 위치: 가운데 정렬 기준 snapGrid 사이를 보간 */
    function idxTranslate(pos){
        const grid = portfolioSwiper.snapGrid,
            idx = Math.min(Math.floor(pos), last - 1),
            rate = pos - idx;

        if(last < 1) return -grid[0];
        return -(grid[idx] + (grid[idx + 1] - grid[idx]) * rate);
    }

    /* 스크롤 위치 → 슬라이드 위치 (고정 구간 밖에서는 처음/마지막 장에 머묾) */
    function scrollSync(){
        /* 드래그·가운데 이동 중, 그리고 dragSync 가 스크롤 위치를 맞춘 직후(반올림 차이로 카드가 닫히지 않도록)는 건너뜀 */
        if(isDrag || isMove || isSyncing || distance <= 0) return;

        const rate = Math.min(Math.max(($(window).scrollTop() - pinStart) / distance, 0), 1),
            pos = first + (last - first) * rate,
            translate = idxTranslate(pos),
            gap = Math.abs(portfolioSwiper.translate - translate);

        if(gap < 0.5) return;

        activeClear();
        /* 드래그로 다른 장에 가 있다가 스크롤하면 크게 차이 남 → 이때만 짧게 애니메이션 */
        portfolioSwiper.setTransition(gap > 50 ? 300 : 0);
        portfolioSwiper.setTranslate(translate);
        portfolioSwiper.updateActiveIndex();
        portfolioSwiper.updateSlidesClasses();
        progressUpdate(pos);
    }

    /* 드래그로 넘긴 장 → 스크롤 위치 (고정 구간 안에서, 스크롤로 갈 수 있는 장일 때만) */
    function dragSync(){
        const top = $(window).scrollTop(),
            idx = portfolioSwiper.activeIndex;

        if(distance <= 0 || top < pinStart || top > pinStart + distance || idx < first) return;

        const target = Math.round(pinStart + distance * (idx - first) / Math.max(last - first, 1));

        isSyncing = true;
        requestAnimationFrame(function(){
            requestAnimationFrame(function(){
                isSyncing = false;
            });
        });
        if(lenis){
            lenis.scrollTo(target, {immediate:true, force:true});
        } else {
            window.scrollTo(0, target);
        }
    }

    /* 고정 위치·구간 계산: 슬라이드 영역(.portfolio-slider) 세로 중심 = 화면 세로 중심
       - 1279px 이하(태블릿·모바일): 세로 스크롤로 슬라이드를 넘기지 않음 → 고정 구간 0 (슬라이드는 드래그로만 이동, 고정 해제는 sub.css) */
    const mqMobile = window.matchMedia("(max-width:1279px)");

    function pinUpdate(){
        if(mqMobile.matches){
            distance = 0;
            $sect[0].style.setProperty("--pin-top", "0px");
            $main[0].style.setProperty("--pin-dist", "0px");
            return;
        }

        /* 고정 위치는 섹션이 화면 위로 잘리지 않는 범위(화면높이 - 섹션높이, 최대 0) 안에서만 올림
           → 섹션이 화면 안에 다 들어오면(PC: sub.css 에서 --px 를 화면 높이에 맞춤) 0 → 타이틀~페이지 바가 고정 내내 한 화면에 보임 */
        const winH = window.innerHeight,
            center = $slider[0].offsetTop + $slider.outerHeight() / 2,
            pinTop = Math.max(Math.min(0, winH / 2 - center), Math.min(0, Math.ceil(winH - $sect.outerHeight()))),	/* ceil: 1px 미만 차이(소수점 크기)는 무시 */
            grid = portfolioSwiper.snapGrid;

        distance = Math.round(Math.abs((grid[last] || 0) - (grid[first] || 0)) * scrollRate);
        $sect[0].style.setProperty("--pin-top", pinTop + "px");
        $main[0].style.setProperty("--pin-dist", distance + "px");
        pinStart = $main.offset().top - pinTop;	/* 섹션은 main 의 첫 요소 (sticky 중에는 offsetTop 이 바뀌므로 main 기준) */
        scrollSync();
    }

    /* 고정 구간 속도 제한 + 마지막 카드 멈춤 (Lenis 부드러운 스크롤이 있을 때, 마우스 휠·트랙패드)
       - 휠 입력을 Lenis 보다 먼저 받아(window capture) 스크롤 목표를 직접 정함
         고정 구간에 걸치는 동안 목표는 현재 위치에서 카드 aheadRate 장 거리(step)까지만 앞서갈 수 있음 → 세게 굴려도 한꺼번에 끝까지 가지 않음
         위·아래 어느 쪽에서 들어오든 구간 경계에서 step 거리까지만 허용
       - 아래로 가다 마지막 카드에 닿으면 멈춤: 휠을 잠시 멈추고(wheelGap) holdTime 이 지난 뒤의 새 휠부터 footer 쪽으로 스크롤
       - 조정값: aheadRate(앞서갈 수 있는 거리, 카드 장 수 — 작을수록 느림), holdTime(마지막 카드에서 멈춰 있는 최소 시간, ms), wheelGap(이 시간 이상 휠이 멈추면 새 휠 동작으로 봄, ms) */
    const aheadRate = 1,
        holdTime = 800,
        wheelGap = 200;
    let wheelTime = 0, holdGesture = false, holdUntil = 0;

    function wheelLimit(e){
        if(!lenis || distance <= 0 || e.ctrlKey || !e.deltaY) return;

        const now = Date.now(),
            delta = e.deltaY * (e.deltaMode === 1 ? 40 : 1),
            dir = delta > 0 ? 1 : -1,
            cur = lenis.animatedScroll,
            end = pinStart + distance,
            step = distance / Math.max(last - first, 1) * aheadRate,
            next = lenis.targetScroll + delta;
        let limit = null;

        if(now - wheelTime > wheelGap) holdGesture = false;
        wheelTime = now;

        /* 마지막 카드 멈춤: 같은 휠 동작이 이어지는 동안 + holdTime 동안 아래로 못 감 */
        if(dir > 0 && cur >= end - 2 && (holdGesture || now < holdUntil)){
            holdGesture = true;
            e.preventDefault();
            e.stopPropagation();
            return;
        }

        if(dir > 0){
            if(cur < pinStart) limit = pinStart + step;
            else if(cur < end - 2) limit = Math.min(cur + step, end);
        } else {
            if(cur > end) limit = end - step;
            else if(cur > pinStart + 2) limit = Math.max(cur - step, pinStart);
        }

        /* 구간에 걸치지 않는 스크롤은 Lenis 그대로 */
        if(limit === null || (dir > 0 ? next <= limit : next >= limit)) return;

        e.preventDefault();
        e.stopPropagation();
        lenis.scrollTo(limit);

        if(dir > 0 && limit >= end && cur < end - 2 && !holdGesture){
            holdGesture = true;
            holdUntil = now + holdTime;
        }
    }

    waveUpdate(portfolioSwiper);
    progressUpdate(first);

    /* 새로고침 시 브라우저가 이전 스크롤 위치를 복원하면 그 위치에 맞는 카드가 가운데에 옴
       → 이 페이지는 스크롤 복원을 끄고 항상 맨 위(첫 카드 가운데)에서 시작 */
    if("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    if(lenis) lenis.scrollTo(0, {immediate:true, force:true});

    pinUpdate();

    /* 가운데 정렬·물결 위치가 화면에 반영된 다음 프레임에 나타남 → 왼쪽에서 가운데로 튀는 깜빡임 없음 */
    requestAnimationFrame(function(){
        $slider.addClass("on");
    });

    window.addEventListener("wheel", wheelLimit, {capture:true, passive:false});
    $(window).on("scroll", scrollSync);
    /* 크기 다시 계산: 카드 폭에 transition 이 있어 화면 폭이 바뀌면 카드가 0.4초 동안 새 폭으로 바뀌는 중 → 그 사이에 재면 예전 폭으로 계산돼 가운데가 어긋남
       → 재는 순간만 transition 을 끄고(.is-measure, sub.css) 최종 폭으로 계산 */
    function sizeUpdate(){
        activeClear();	/* 넓어진 카드가 있으면 그 폭으로 재지 않도록 닫고 잼 */
        $slider.addClass("is-measure");
        $slider[0].offsetWidth;
        portfolioSwiper.update();
        $slider.removeClass("is-measure");
        pinUpdate();
    }
    $(window).on("resize load", sizeUpdate);
    /* 스크롤바가 생기거나 없어지는 등 resize 이벤트 없이 슬라이드 영역 폭이 바뀌어도 다시 계산
       (카드 크기가 화면 폭 기준이라 예전 크기로 계산하면 가운데 카드가 어긋남 / 넓어지는 효과는 영역 폭을 바꾸지 않음) */
    if(typeof ResizeObserver !== "undefined"){
        let sliderW = $slider[0].clientWidth;
        new ResizeObserver(function(){
            const w = $slider[0].clientWidth;
            if(w === sliderW) return;
            sliderW = w;
            sizeUpdate();
        }).observe($slider[0]);
    }
}

/* 포트폴리오 공통 상세(portfolio_view_01.html) BACK TO LIST: 포트폴리오 목록(portfolio_01~05)에서 들어왔으면 그 목록으로 돌아감
   그 밖의 경로(주소 직접 입력·외부 링크 등)로 들어오면 html 에 적힌 기본 주소(portfolio_01.html)로 이동 */
function portfolioBackAction(){
    const $btn = $(".sect-portfolio-view .btn-back");
    let ref;

    if(!$btn.length || !document.referrer) return;
    try {
        ref = new URL(document.referrer);
    } catch(e) {
        return;
    }
    if(ref.origin === location.origin && /\/portfolio_0[1-5]\.html$/.test(ref.pathname)){
        $btn.attr("href", ref.pathname.split("/").pop());
    }
}

/* INQUIRY 목록(inquiry_list.html) 분류 필터: 칩을 누르면 .active 전환, 같은 data-category 의 박스만 표시 (전체는 all) */
function inquiryFilterAction(){
    const $btns = $(".inquiry-filter-btn"),
        $items = $(".inquiry-item"),
        $empty = $(".inquiry-empty");

    if(!$btns.length || !$items.length) return;

    $btns.on("click", function(){
        const filter = $(this).data("filter");
        let count = 0;

        $btns.removeClass("active").attr("aria-pressed", false);
        $(this).addClass("active").attr("aria-pressed", true);

        $items.each(function(){
            const isShow = filter === "all" || $(this).data("category") === filter;
            $(this).prop("hidden", !isShow);
            if(isShow) count++;
        });
        $empty.prop("hidden", count > 0);
    });
}

/* INQUIRY 목록 비밀번호 확인 모달: 박스를 누르면 상태·본문·날짜·작성자를 모달에 넣고 .on
   닫기 버튼·dim·Esc 로 닫고, 닫으면 누른 박스로 포커스를 되돌림. 열려 있는 동안 Lenis 스크롤 정지
   답변 확인하기(submit)는 개발 연동 영역 → 퍼블리싱에서는 기본 제출만 막음 */
function inquiryModalAction(){
    const $modal = $("#inquiryModal"),
        $links = $(".inquiry-link");
    let $opener = null;

    if(!$modal.length || !$links.length) return;

    const $input = $modal.find(".input-pw");

    function modalOpen($link){
        const $item = $link.closest(".inquiry-item");

        $opener = $link;
        const $state = $link.find(".state"); // 2026-12-16_퍼블1차수정 : 추가
        $modal.find(".state").text($state.text()).attr("class", $state.attr("class")); // 상태 색(is-done·is-ing·is-wait)도 같이 옮김 // 2026-12-16_퍼블1차수정 : 수정
        $("#inquiryModalTxt").text($link.find(".inquiry-txt").text());
        $modal.find(".date").text($item.data("date"));
        $modal.find(".writer").text($item.data("writer"));
        $input.val("");

        $modal.addClass("on").attr("aria-hidden", false);
        if(lenis) lenis.stop();
        setTimeout(function(){ $input.trigger("focus"); }, 50);
    }
    function modalClose(){
        $modal.removeClass("on").attr("aria-hidden", true);
        if(lenis) lenis.start();
        if($opener) $opener.trigger("focus");
    }

    $links.on("click", function(){
        modalOpen($(this));
    });
    $modal.find(".btn-close, .inquiry-modal-dim").on("click", modalClose);
    $(document).on("keydown", function(e){
        if(e.key === "Escape" && $modal.hasClass("on")) modalClose();
    });
    $modal.find(".inquiry-modal-form").on("submit", function(e){
        e.preventDefault();
    });
}

/* 개인정보 처리 방침 모달 (inquiry_write.html · contact.html 공통)
   약관확인을 누르면 .on, 닫기 버튼·dim·Esc 로 닫고 약관확인 버튼으로 포커스를 되돌림. 열려 있는 동안 Lenis 스크롤 정지 */
function inquiryTermsAction(){
    const $modal = $("#inquiryTermsModal"),
        $btnTerms = $(".btn-terms");

    if(!$modal.length || !$btnTerms.length) return;

    function termsClose(){
        $modal.removeClass("on").attr("aria-hidden", true);
        if(lenis) lenis.start();
        $btnTerms.trigger("focus");
    }

    $btnTerms.on("click", function(){
        $modal.addClass("on").attr("aria-hidden", false);
        if(lenis) lenis.stop();
        setTimeout(function(){ $modal.find(".btn-close").trigger("focus"); }, 50);
    });
    $modal.find(".btn-close, .inquiry-modal-dim").on("click", termsClose);
    $(document).on("keydown", function(e){
        if(e.key === "Escape" && $modal.hasClass("on")) termsClose();
    });
}

/* INQUIRY 입력(inquiry_write.html) 문의하기(submit): 개발 연동 영역 → 퍼블리싱에서는 필수 항목(브라우저 기본 검사)만 확인하고 제출은 막음 */
function inquiryWriteAction(){
    const $form = $("#inquiryForm");

    if(!$form.length) return;

    $form.on("submit", function(e){
        e.preventDefault();
    });
}

/* CONTACT(contact.html) 문의 폼
   - ROUTE·SERVICE 칩(체크박스, 여러 개 선택): 그룹마다 1개 이상 필수 → 하나도 없으면 첫 칩에 setCustomValidity 로 브라우저 기본 검사 메시지 표시
   - 파일첨부: 선택한 파일 이름을 왼쪽 입력칸에 표시, 입력칸을 눌러도 파일 선택 창 열림
   - 문의하기(submit): 개발 연동 영역 → 필수 항목 확인만 하고 제출은 막음 */
function contactFormAction(){
    const $form = $("#contactForm");

    if(!$form.length) return;

    const $groups = $form.find(".contact-chip-list"),
        $file = $("#contactFile"),
        $fileName = $("#contactFileName");

    function groupCheck($group){
        const $chks = $group.find("input[type='checkbox']"),
            msg = $chks.filter(":checked").length ? "" : $group.data("required-msg");
        $chks[0].setCustomValidity(msg);
    }

    $groups.each(function(){
        const $group = $(this);
        groupCheck($group);
        $group.on("change", "input", function(){ groupCheck($group); });
    });

    $file.on("change", function(){
        const files = this.files;
        $fileName.val(files && files.length ? files[0].name : "");
    });
    $fileName.on("click", function(){
        $file.trigger("click");
    });

    $form.on("submit", function(e){
        e.preventDefault();
    });
}

/* .ani-third / .ani-third-group: 요소 윗선이 화면 아래에서 1/3 지점(화면 높이의 2/3 선)에 닿으면 .on → 아래에서 위로 올라옴
   - .ani-third: 요소 자체가 올라옴
   - .ani-third-group: 묶음에 .on → 안의 .ani-third-item 들이 sub.css 에 적힌 시간차로 올라옴 (portfolio_view_02 case-brand-info)
   요소가 화면 아래로 완전히 벗어나면(스크롤을 위로 올리면) .on 을 떼서 처음 상태로 되돌림 (main.js aniSlideScrollActive 와 같은 방식) */
function aniThirdAction(){
    const $self = $(".ani-third"),
        $groups = $(".ani-third-group"),
        $targets = $self.add($groups);

    if(!$targets.length) return;

    if(!("IntersectionObserver" in window)){
        $targets.addClass("on");
        return;
    }

    /* 화면 아래쪽 1/3 을 감지 범위에서 빼서, 윗선이 2/3 선을 넘을 때 시작
       .ani-third 는 숨김 상태에서 요소가 100px 아래로 내려가 있으므로(sub.css translateY 100px) 그만큼 감지선을 아래로 보정
       .ani-third-group 은 묶음 자체가 움직이지 않으므로 보정 없음
       감지선은 화면 높이 기준 px 이라 창 크기가 바뀌면 다시 만듦 */
    const observers = [];
    let resizeTimer;

    function observerMake($els, shift){
        if(!$els.length) return;
        const observer = new IntersectionObserver(function(entries){
            entries.forEach(function(entry){
                if(entry.isIntersecting) $(entry.target).addClass("on");
            });
        }, {rootMargin:"0px 0px " + Math.min(0, shift - window.innerHeight / 3) + "px 0px", threshold:0});
        $els.each(function(){
            observer.observe(this);
        });
        observers.push(observer);
    }

    function showObserve(){
        while(observers.length) observers.pop().disconnect();
        observerMake($self, 100);
        observerMake($groups, 0);
    }

    showObserve();
    $(window).on("resize", function(){
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(showObserve, 200);
    });

    const hideObserver = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
            if(!entry.isIntersecting && entry.boundingClientRect.top > 0) $(entry.target).removeClass("on");
        });
    }, {threshold:0});

    $targets.each(function(){
        hideObserver.observe(this);
    });
}
/* [E] 2026-12-11_퍼블 : 추가 */
