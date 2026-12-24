/**
 * Markup of the scroll-driven 3D walkthrough of St. Joseph's Chapel, on that project's page.
 * It stays hidden, and nothing 3D downloads, until the visitor presses "Start 3D walkthrough"
 * (src/ui/project.js). src/main.js drives it; src/scenes/chapel holds the model and camera.
 */

/** Project whose page opens with the walkthrough. */
export const WALKTHROUGH_PROJECT_ID = 'st-joseph';

/** Canvas and loading indicator, placed before the header. */
export const WALKTHROUGH_SHELL = `<canvas id="gl"></canvas>
    <div class="veil"></div>
    <div class="scene-loader" id="sceneLoader" role="status">
      <span class="scene-loader-ring"></span>
      <svg class="logo scene-loader-logo" viewBox="0 0 517 517" aria-hidden="true">
        <path
          class="lk"
          fill-rule="evenodd"
          d="M264 0H386V128H517V250H389V517H0V128H264Z M127 254H264V391H127Z"
        />
        <path class="lr" d="M389 250H517L389 517Z" />
      </svg>
      <span class="scene-loader-word"
        ><span class="sr-only">Loading, please wait</span
        ><span class="scene-loader-letters" aria-hidden="true"
          ><i style="--i: 0">L</i><i style="--i: 1">o</i><i style="--i: 2">a</i
          ><i style="--i: 3">d</i><i style="--i: 4">i</i><i style="--i: 5">n</i
          ><i style="--i: 6">g</i><i style="--i: 7">,</i><i style="--i: 8">&nbsp;</i
          ><i style="--i: 9">p</i><i style="--i: 10">l</i><i style="--i: 11">e</i
          ><i style="--i: 12">a</i><i style="--i: 13">s</i><i style="--i: 14">e</i
          ><i style="--i: 15">&nbsp;</i><i style="--i: 16">w</i><i style="--i: 17">a</i
          ><i style="--i: 18">i</i><i style="--i: 19">t</i></span
        ></span
      >
    </div>`;

/** Chapter rail, captions and the scroll spacer, placed first inside <main>. */
export const WALKTHROUGH_STORY = `<div class="hud" id="hud">
        <div class="rail">
          <div class="track"><i id="rail"></i></div>
          <div class="ticks">
            <span data-c="0">Exterior</span>
            <span data-c="1">Grotto</span>
            <span data-c="2">Interior</span>
            <span data-c="3">Overview</span>
          </div>
        </div>
      </div>

      <div class="caps" id="caps">
        <div class="cap hero" data-k="0">
          <div class="eb">3D walkthrough</div>
          <div class="cap-title">St. Joseph’s Chapel</div>
          <p>Scroll to walk through the chapel<br />and grotto at Chengalpet.</p>
          <div class="hero-actions">
            <a class="hero-btn hero-btn-primary" href="#projectIntro">Skip to project details</a>
          </div>
        </div>
        <div class="cap" data-k="1">
          <div class="eb">St. Joseph’s Chapel</div>
          <div class="cap-title">An ark of refuge</div>
          <p>
            The chapel and grotto are drawn from Noah’s Ark,<br />a symbol of safety and salvation.
          </p>
        </div>
        <div class="cap right" data-k="2">
          <div class="eb">The grotto</div>
          <div class="cap-title">On the water</div>
          <p>
            The smallest curve shelters the grotto,<br />set on water like the ark on the flood.
          </p>
        </div>
        <div class="cap" data-k="3">
          <div class="eb">Form</div>
          <div class="cap-title">Three curves</div>
          <p>
            Three parabolic curves rise at different heights:<br />the outer shell, the entrance and
            the grotto.
          </p>
        </div>
        <div class="cap" data-k="4">
          <div class="eb">Entrance</div>
          <div class="cap-title">The only way in</div>
          <p>The second curve frames the glass entrance,<br />the single way into the chapel.</p>
        </div>
        <div class="cap" data-k="6">
          <div class="eb">Interior</div>
          <div class="cap-title">Coloured light</div>
          <p>
            Pointed windows line both sides of the shell.<br />Their glass fills the nave with warm
            light.
          </p>
        </div>
        <div class="cap" data-k="8">
          <div class="eb">Altar</div>
          <div class="cap-title">A quiet conversation</div>
          <p>Designed for one-to-one prayer<br />rather than for large gatherings.</p>
        </div>
        <div class="cap right" data-k="9">
          <div class="eb">The vault</div>
          <div class="cap-title">One curve overhead</div>
          <p>The parabolic shell is both wall and roof,<br />rising in a single sweep.</p>
        </div>
        <div class="cap finale" data-k="13">
          <div class="eb">Chengalpet · Completed 2016</div>
          <div class="cap-title">St. Joseph’s Chapel</div>
          <p>A 1,975 sq ft chapel and grotto<br />within the St. Joseph’s Church complex.</p>
        </div>
      </div>

      <div id="story"></div>`;

/** Start button (hidden until the script is ready) and its status line, in the page's hero. */
export const WALKTHROUGH_START = `<button class="hero-btn hero-btn-primary" type="button" id="walkthroughStart" hidden>Start 3D walkthrough</button>`;
export const WALKTHROUGH_STATUS = `<p class="walkthrough-status" id="walkthroughStatus" role="status"></p>`;
