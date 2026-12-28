<?php
if (!defined('ABSPATH')) {
    exit;
}
get_header();

while (have_posts()) :
    the_post();
    ?>
    <article class="bg-canvas pb-16 pt-8 sm:pt-12">
        <div class="mx-auto max-w-4xl space-y-8 px-4 sm:px-6 lg:px-8">
            <div>
                <h1 class="font-display text-3xl font-bold leading-tight text-ask-ink sm:text-4xl"><?php the_title(); ?></h1>
            </div>
            <div class="prose max-w-none space-y-4 rounded-[26px] border border-[#EAE2DE] bg-surface p-6 text-sm leading-[1.85] text-[#364D56] sm:p-10 sm:text-base">
                <?php the_content(); ?>
            </div>
        </div>
    </article>
    <?php
endwhile;

get_footer();
